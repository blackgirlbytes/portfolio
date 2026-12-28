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

function shareLinks(title, by, url) {
  const caption = `“${title}” by ${by}`;
  const draft = encodeURIComponent(caption + "\n\n" + url);
  const link = encodeURIComponent(url);
  return [
    ["X", `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${link}`],
    ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${link}`],
    ["Bluesky", `https://bsky.app/intent/compose?text=${draft}`],
    ["Threads", `https://www.threads.com/intent/post?text=${draft}`],
  ].map(([name, href]) =>
    `<a href="${xml(href)}" target="_blank" rel="noopener noreferrer" aria-label="Share on ${name}">${name}</a>`
  ).join("\n        ");
}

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
  const original = readFileSync(path, "utf8");
  let html = original;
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
  // Provide static alternatives to interactive diagrams outside the website.
  for (const figure of body.querySelectorAll("figure[data-markdown-image]")) {
    const image = doc.createElement("img");
    image.setAttribute("src", new URL(figure.getAttribute("data-markdown-image"), url).href);
    image.setAttribute("alt", figure.getAttribute("data-markdown-alt") || "");
    figure.parentNode.replaceChild(image, figure);
  }
  const subtitle = article?.querySelector("[data-article-subtitle]");
  const content = md.turndown(body);
  if (!content.trim()) throw Error("Empty Markdown in " + path);
  writeFileSync(join(dir, "index.md"), [
    "# " + md.escape(title).replaceAll("<", "&lt;"), by + " · " + date, "[Read on the website](" + url + ")", credit,
    subtitle && !body.contains(subtitle) ? md.turndown(subtitle) : "", content,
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
  // Keep both rows outside the article, including posts with nested GitHub embeds.
  if (!html.includes('id="share-writing"')) {
    const follow = html.includes('id="follow-writing"') ? "" : `
      <section id="follow-writing" aria-label="Follow my writing">
        <strong>Follow my writing</strong>
        <a href="../../feed.xml">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="5" cy="19" r="1" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/>
          </svg>Subscribe via RSS
        </a>
        <a href="https://www.linkedin.com/newsletters/the-agent-whisperer-7456853816626483200/">My LinkedIn newsletter</a>
      </section>`;
    const end = html.lastIndexOf("</article>");
    if (end < 0) throw Error("Missing article end in " + slug);
    const offset = end + "</article>".length;
    html = html.slice(0, offset) + `
      <section id="share-writing" aria-label="Share this post">
        <strong>Share this post</strong>
        ${shareLinks(title, by, url)}
      </section>` + follow + html.slice(offset);
  }
  const links = [
    '<link rel="stylesheet" href="../_assets/subscribe.css">',
    ...(narrated ? ['<link rel="stylesheet" href="../_assets/narration.css">'] : []),
    '<script defer src="../../counts.js" data-article="' + xml(slug) + '"></script>',
    '<script defer src="../../discussion.js" data-slug="' + xml(slug) + '" data-threads="' + (bluesky[slug] || []).join(",") + '"></script>',
    '<link rel="alternate" type="text/markdown" href="' + markdown + '">',
    '<link rel="alternate" type="application/rss+xml" title="Rizèl Scarlett | Articles and essays" href="' + feed + '">',
  ].filter(tag => !html.includes(tag));
  if (links.length) html = html.replace("</head>", links.join("\n") + "\n</head>");
  if (html !== original) writeFileSync(path, html);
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
