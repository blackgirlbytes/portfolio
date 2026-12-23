import { readFileSync } from "node:fs";
import domino from "@mixmark-io/domino";
import { pagesUrl } from "../lib/site-url.mjs";

const read = path => readFileSync(path, "utf8");
const existing = new Set(read("scripts/devto-existing.txt").trim().split(/\r?\n/));
const index = domino.createDocument(read("out/writing/index.html"));
const posts = new Map();

// Only local links in the technical archive qualify. Never backfill the original archive.
for (const anchor of index.querySelectorAll("a[href]")) {
  const url = new URL(anchor.getAttribute("href"), pagesUrl + "writing/");
  const slug = url.pathname.split("/").at(-2);
  if (!slug || existing.has(slug) || posts.has(slug) || !/^[a-z0-9-]+$/.test(slug)) continue;
  if (url.href !== pagesUrl + "writing/" + slug + "/index.html") continue;

  const dir = "out/writing/" + slug;
  const doc = domino.createDocument(read(dir + "/index.html"));
  const title = doc.querySelector("h1").textContent.replace(/\s+/g, " ").trim();
  const main_image = doc.querySelector('meta[property="og:image"]').getAttribute("content");
  const markdown = read(dir + "/index.md");
  const header = "[Read on the website](" + url.href + ")\n\n";
  const body = markdown.slice(markdown.indexOf(header) + header.length).trim()
    // Convert the Markdown export's YouTube player links to native DEV embeds.
    .replace(/^\[[^\n]*?\]\(<(https:\/\/www\.youtube\.com\/embed\/[\w-]{11}\?start=\d+)>\)$/gm,
      "{% embed $1 %}");
  if (!markdown.includes(header) || !body || !main_image.startsWith(pagesUrl)) {
    throw Error("Invalid DEV export for " + slug);
  }
  const tags = (doc.querySelector('meta[name="keywords"]')?.getAttribute("content") || "")
    .toLowerCase().split(",").map(tag => tag.replace(/[^a-z0-9]/g, "")).filter(Boolean);
  posts.set(slug, { title, main_image, canonical_url: url.href, body_markdown: body,
    tags: [...new Set(tags.length ? tags : ["programming"])].slice(0, 4) });
}
console.log(JSON.stringify([...posts.values()]));
