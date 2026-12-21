import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import domino from "@mixmark-io/domino";
import Turndown from "turndown";
import plugins from "turndown-plugin-gfm";

import { siteUrl as site } from "../lib/site-url.mjs";
const feed = site + "feed.xml";
const xml = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const text = element => element?.textContent.replace(/\s+/g, " ").trim();
const md = new Turndown({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-" });
md.use(plugins.gfm);
md.remove(["script", "style", "button", "svg"]);
// Some imported posts use bare pre elements or highlighted spans.
md.addRule("codeBlocks", {
  filter: "pre",
  replacement(_, node) {
    const code = node.textContent;
    const fence = "`".repeat(Math.max(3, ...(code.match(/`+/g) || []).map(run => run.length + 1)));
    const language = node.querySelector("code")?.className.match(/language-([\w+-]+)/)?.[1] || "";
    return "\n\n" + fence + language + "\n" + code + (code.endsWith("\n") ? "" : "\n") + fence + "\n\n";
  },
});
md.addRule("media", {
  filter: ["iframe", "audio", "video"],
  replacement(content, node) {
    const src = node.getAttribute("src") || node.querySelector("source")?.getAttribute("src");
    const label = node.getAttribute("title") || node.getAttribute("aria-label") || node.localName;
    const link = src ? "[" + label + "](<" + src + ">)" : "";
    return "\n\n" + link + "\n\n" + content.trim() + "\n\n";
  },
});

// A failed social lookup must never block static publishing.
if (process.env.VERCEL || process.env.GITHUB_ACTIONS) {
  try { await import("./bluesky.mjs"); }
  catch { console.warn("Bluesky unavailable, using saved threads."); }
}
const bluesky = JSON.parse(readFileSync("lib/bluesky.json", "utf8"));
const posts = [];
for (const slug of readdirSync("out/writing")) {
  const dir = join("out/writing", slug);
  const path = join(dir, "index.html");
  if (!existsSync(path)) continue;
  let html = readFileSync(path, "utf8");
  const doc = domino.createDocument(html);
  const url = site + "writing/" + slug + "/index.html";
  const markdown = new URL("index.md", url).href;
  const meta = key => doc.querySelector('meta[property="' + key + '"]')?.getAttribute("content");
  const title = text(doc.querySelector("h1"));
  const date = meta("article:published_time") || doc.querySelector("time[datetime]")?.getAttribute("datetime");
  const by = text(doc.querySelector(".by")) || doc.querySelector('meta[name="author"]')?.getAttribute("content") || "Rizèl Scarlett";
  const article = doc.querySelector("article");
  const body = article?.querySelector(".copy") || article;
  if (!title || !body || !Number.isFinite(Date.parse(date))) throw Error("Missing title, article or publication date in " + path);

  // Relative links need to work even when Markdown is read outside the site.
  for (const attr of ["href", "src"]) {
    for (const el of doc.querySelectorAll("[" + attr + "]")) {
      el.setAttribute(attr, new URL(el.getAttribute(attr), url).href);
    }
  }
  for (const link of body.querySelectorAll("a[aria-label]")) {
    if (!link.hasChildNodes()) link.textContent = link.getAttribute("aria-label");
  }
  const origin = doc.querySelector(".origin, small a[href*='linkedin.com'], header a[href*='linkedin.com']");
  const credit = origin ? md.turndown(origin.closest("small") || origin.parentElement.closest("p") || origin) : "";
  const content = md.turndown(body);
  if (!content.trim()) throw Error("Empty Markdown in " + path);
  writeFileSync(join(dir, "index.md"), [
    "# " + md.escape(title).replaceAll("<", "&lt;"), by + " · " + date, "[Read on the website](" + url + ")", credit, content,
  ].filter(Boolean).join("\n\n") + "\n");

  // Only complete local recordings get controls. Keep player copy out of Markdown and RSS.
  const narrated = existsSync(join(dir, "narration.mp3")) && !html.includes('src="narration.mp3"');
  if (narrated) {
    const anchor = slug === "conversational-memory"
      ? /<div class="byline">[\s\S]*?<\/div>/
      : /<p class="origin">[\s\S]*?<\/p>/;
    if (!anchor.test(html)) throw Error("Missing narration position in " + slug);
    html = html.replace(anchor, match => match + `
      <div class="article-narration">
        <div id="listen-title">Listen to this article</div>
        <div id="listen-note">AI narration using my voice clone</div>
        <audio controls preload="none" src="narration.mp3"
          aria-labelledby="listen-title" aria-describedby="listen-note">
          <a href="narration.mp3">Download the narration</a>
        </audio>
      </div>`);
  }
  const links = [
    ...(narrated ? ['<link rel="stylesheet" href="../_assets/narration.css">'] : []),
    '<script defer src="../../counts.js" data-article="' + xml(slug) + '"></script>',
    '<script defer src="../../discussion.js" data-slug="' + xml(slug) + '" data-threads="' + (bluesky[slug] || []).join(",") + '"></script>',
    '<link rel="alternate" type="text/markdown" href="' + markdown + '">',
    '<link rel="alternate" type="application/rss+xml" title="Rizèl Scarlett | Articles and essays" href="' + feed + '">',
  ].filter(tag => !html.includes(tag));
  if (links.length) writeFileSync(path, html.replace("</head>", links.join("\n") + "\n</head>"));
  posts.push({ title, url, by, date, description: meta("og:description") || text(body.querySelector("p")) || title });
}

posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const items = posts.map(post => `    <item>
      <title>${xml(post.title)}</title>
      <link>${xml(post.url)}</link>
      <guid isPermaLink="true">${xml(post.url)}</guid>
      <dc:creator>${xml(post.by)}</dc:creator>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${xml(post.description)}</description>
    </item>`);
writeFileSync("out/feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Rizèl Scarlett | Articles and essays</title>
    <link>${site}</link>
    <atom:link href="${feed}" rel="self" type="application/rss+xml"/>
    <description>Technical articles and personal essays by Rizèl Scarlett.</description>
    <language>en</language>
${items.join("\n")}
  </channel>
</rss>
`);
console.log("Exported Markdown and RSS for " + posts.length + " posts.");
