import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { publish } from "../scripts/devto-publish.mjs";
import { pagesUrl } from "../lib/site-url.mjs";

test("only new local technical posts enter the DEV export", t => {
  const cwd = mkdtempSync(join(tmpdir(), "devto-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const write = (path, text) => writeFileSync(join(cwd, path), text);
  mkdirSync(join(cwd, "scripts"));
  mkdirSync(join(cwd, "out/writing/new"), { recursive: true });
  write("scripts/devto-existing.txt", "old\n");
  write("out/writing/index.html", `
    <a href="../writing/old/index.html">Old</a><a href="../essays/">Essays</a>
    <a href="https://example.org/writing/new/index.html">Other</a>
    <a href="../writing/new/index.html">New</a>`);
  const url = pagesUrl + "writing/new/index.html";
  write("out/writing/new/index.html", `<meta property="og:image" content="${pagesUrl}cover.png"><h1>A &amp; B</h1>`);
  write("out/writing/new/index.md", `# A & B\n\nAuthor\n\n[Read on the website](${url})\n\nHello!`);
  const posts = JSON.parse(execFileSync(process.execPath, [resolve("scripts/devto-export.mjs")], { cwd }));
  assert.deepEqual(posts, [{ title: "A & B", main_image: pagesUrl + "cover.png", canonical_url: url,
    body_markdown: "Hello!", tags: ["programming"] }]);
});

test("publish once, update by canonical URL, respect drafts and manual posts", async () => {
  const post = { title: "New", canonical_url: pagesUrl + "writing/new/index.html", body_markdown: "Hello" };
  const writes = [];
  let saved;
  const api = async (path, method, data) => {
    if (path === "users/me") return { username: "blackgirlbytes" };
    if (path.startsWith("articles/me/")) return saved ? [saved] : [];
    writes.push([method, path]);
    saved = { ...data, id: 42, url: "https://dev.to/example" };
    return saved;
  };
  await publish([post], api);
  assert.equal(saved.published, true);
  await publish([post], api);
  await publish([{ ...post, body_markdown: "Edited" }], api);
  saved.published = false;
  await publish([post], api);
  saved = { ...post, published: true, id: 43 };
  await publish([post], api);
  saved.canonical_url = "https://example.org";
  await publish([post], api);
  assert.deepEqual(writes, [["POST", "articles"], ["PUT", "articles/42"]]);
});
