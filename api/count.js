const { get, put, BlobPreconditionFailedError } = require("@vercel/blob");
const posts = require("../lib/migrated.json");
const articles = new Set(["voice-agents-in-persistent-sandboxes", "voice-latency", "conversational-memory", ...posts.map(post => post.slug)]);
const origins = new Set([
  "https://blackgirlbytes.com", "https://www.blackgirlbytes.com",
  "https://blackgirlbytes-portfolio.vercel.app", "https://blackgirlbytes.github.io",
]);
const key = "portfolio-counts.json";

async function totals(slug, visitor, view) {
  // Update both totals together. If another reader won the race, reread and retry.
  for (let attempt = 0; attempt < 6; attempt++) {
    const current = await get(key, { access: "private", useCache: false });
    const data = current ? await new Response(current.stream).json() : { visitors: 0, views: {} };
    if (visitor) data.visitors++;
    if (view) data.views[slug] = (data.views[slug] || 0) + 1;
    if (visitor || view) {
      try {
        await put(key, JSON.stringify(data), {
          access: "private", addRandomSuffix: false, contentType: "application/json",
          ...(current ? { allowOverwrite: true, ifMatch: current.blob.etag } : { allowOverwrite: false }),
        });
      } catch (error) {
        if (current && !(error instanceof BlobPreconditionFailedError)) throw error;
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100 * (attempt + 1)));
        continue;
      }
    }
    return { visitors: data.visitors, views: slug ? data.views[slug] || 0 : undefined };
  }
  throw Error("Counter busy");
}

module.exports = async function count(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const origin = req.headers.origin;
  if (!origins.has(origin)) return res.status(403).end();
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  if (req.method !== "POST") return res.status(405).end();
  if (/bot|spider|crawler|preview|facebookexternalhit/i.test(req.headers["user-agent"] || "")) {
    return res.status(204).end();
  }
  let body = req.body;
  try {
    if (typeof body === "string") body = JSON.parse(body);
  } catch {
    return res.status(400).end();
  }
  const { slug, visitor, view } = body || {};
  if ((slug !== undefined && !articles.has(slug)) || (view && !slug) ||
      typeof visitor !== "boolean" || typeof view !== "boolean") return res.status(400).end();
  try {
    return res.status(200).json(await totals(slug, visitor, view));
  } catch {
    return res.status(503).end();
  }
};
