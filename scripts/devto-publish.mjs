import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";

async function request(path, method = "GET", article) {
  const response = await fetch("https://dev.to/api/" + path, {
    method, redirect: "error", signal: AbortSignal.timeout(30000),
    headers: {
      "api-key": process.env.DEV_TO_API_KEY,
      accept: "application/vnd.forem.api-v1+json",
      "content-type": "application/json",
    },
    body: article && JSON.stringify({ article }),
  });
  if (!response.ok) throw Error(`DEV ${method} ${path} failed (${response.status})`);
  return response.json();
}

export async function publish(posts, api = request) {
  if (!posts.length) return console.log("No new technical articles.");
  if ((await api("users/me")).username !== "blackgirlbytes") throw Error("Unexpected DEV account");
  const articles = [];
  for (let page = 1; ; page++) {
    const batch = await api("articles/me/all?per_page=100&page=" + page);
    articles.push(...batch);
    if (batch.length < 100) break;
  }
  for (const post of posts) {
    const prior = articles.find(item => item.canonical_url === post.canonical_url);
    // Only manage our own cross-posts. Leave manual posts and unpublished drafts alone.
    const hash = createHash("sha256").update(JSON.stringify(post)).digest("hex");
    const marker = `<!-- portfolio-sync:${hash} -->`;
    if (prior) {
      if (!prior.published || !prior.body_markdown?.trimEnd().match(/<!-- portfolio-sync:[a-f0-9]{64} -->$/)) {
        console.log("Skipping unmanaged or unpublished article", prior.id);
        continue;
      }
      if (prior.body_markdown.trimEnd().endsWith(marker)) continue;
    } else if (articles.some(item => item.title.trim().toLowerCase() === post.title.toLowerCase())) {
      console.warn("Skipping possible duplicate", post.canonical_url);
      continue;
    }
    const article = { ...post, body_markdown: post.body_markdown + "\n\n" + marker, published: true };
    const result = await api(prior ? "articles/" + prior.id : "articles", prior ? "PUT" : "POST", article);
    console.log(prior ? "Updated" : "Published", result.url);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.env.DEV_TO_API_KEY) throw Error("Missing DEV_TO_API_KEY");
  await publish(JSON.parse(readFileSync(process.argv[2], "utf8")));
}
