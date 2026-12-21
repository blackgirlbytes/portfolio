const {discuss} = require("../lib/discussion.cjs");
const origins = new Set(["https://blackgirlbytes.com", "https://www.blackgirlbytes.com",
  "https://blackgirlbytes-portfolio.vercel.app", "https://blackgirlbytes.github.io"]);

module.exports = async function discussion(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const origin = req.headers.origin;
  if (!origins.has(origin)) return res.status(403).end();
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  if (req.method !== "POST") return res.status(405).end();
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const ip = req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress;
    return res.status(200).json(await discuss(body || {}, ip));
  } catch (error) {
    return res.status(error instanceof SyntaxError ? 400 : [400,429].includes(error.status) ? error.status : 503).end();
  }
};
