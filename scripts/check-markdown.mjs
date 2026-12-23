import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import domino from "@mixmark-io/domino";
import { siteUrl } from "../lib/site-url.mjs";

const read = path => readFileSync(join("out", path), "utf8");
const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)];
const full = read("llms-full.txt");
const summary = read("llms.txt");
assert.ok(urls.length, "Empty sitemap");
for (const [, url] of urls) {
  assert.ok(url.startsWith(siteUrl), url);
  const path = url.slice(siteUrl.length).replace(/index\.html$/, "");
  const md = path + "index.md";
  const html = domino.createDocument(read(path + "index.html"));
  const links = html.querySelectorAll('link[rel="alternate"][type="text/markdown"]');
  assert.equal(links.length, 1, url);
  assert.equal(links[0].getAttribute("href"), siteUrl + md, url);
  const content = read(md);
  assert.ok(content.startsWith("# ") && content.includes("](" + url + ")"), md);
  assert.ok(full.includes("](" + siteUrl + md + ")"), md);
  if (url.endsWith("/")) {
    assert.ok(summary.includes("](" + siteUrl + md + ")"), md);
    for (const name of html.querySelectorAll("#recommendations figcaption strong")) {
      assert.ok(content.includes(name.textContent), name.textContent);
    }
  }
}
console.log("Verified Markdown for all " + urls.length + " sitemap pages.");
