import {readFileSync, writeFileSync} from "node:fs";

const did = "did:plc:67vv4a35nhirbemmhmaefe4r";
const posts = JSON.parse(readFileSync("lib/migrated.json"));
const file = "lib/bluesky.json";
const threads = JSON.parse(readFileSync(file));
const urls = new Map();
function normalize(link) {
  const url = new URL(link);
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if (host === "block.github.io" && path.startsWith("/goose/")) return "goose-docs.ai" + path.slice(6);
  return host + path;
}
for (const {slug, source} of [...posts,{slug:"voice-agents-in-persistent-sandboxes"},{slug:"voice-latency"},{slug:"conversational-memory"}]) {
  if (source) urls.set(normalize(source), slug);
  urls.set("blackgirlbytes.com/writing/" + slug, slug);
  urls.set("blackgirlbytes.github.io/portfolio/writing/" + slug, slug);
}
let cursor;
for (let page = 0; page < Number(process.argv[2] || 2); page++) {
  const query = new URLSearchParams({actor:did,limit:100,filter:"posts_no_replies"});
  if (cursor) query.set("cursor",cursor);
  const response = await fetch("https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?" + query, {signal:AbortSignal.timeout(5000)});
  if (!response.ok) throw Error("Bluesky returned " + response.status);
  const data = await response.json();
  for (const {post,reason} of data.feed) {
    if (reason || post.author.did !== did || post.record.reply) continue;
    const links = [post.embed?.external?.uri, ...(post.record.facets || []).flatMap(f => f.features.map(x => x.uri))];
    for (const link of links) {
      if (!link || !URL.canParse(link)) continue;
      const slug = urls.get(normalize(link));
      const id = post.uri.split("/").pop();
      if (slug && !threads[slug]?.includes(id)) {
        (threads[slug] ||= []).push(id);
        console.log(slug, id, link);
      }
    }
  }
  cursor = data.cursor;
  if (!cursor) break;
}
writeFileSync(file, JSON.stringify(threads,null,2) + "\n");
