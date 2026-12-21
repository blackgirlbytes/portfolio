const test = require("node:test");
const assert = require("node:assert/strict");
const blob = require("@vercel/blob");
const sdk = require.cache[require.resolve("@vercel/blob")];
let value, version = 0;
sdk.exports = {
  ...blob,
  async get() {
    return value ? { stream: value, blob: { etag: String(version) } } : null;
  },
  async put(key, next, options) {
    assert.equal(options.access, "private");
    if (value && (!options.allowOverwrite || options.ifMatch !== String(version))) {
      throw new blob.BlobPreconditionFailedError();
    }
    value = next;
    version++;
  },
};
const count = require("../api/count.js");
sdk.exports = blob;

async function request(visitor, view, slug, origin = "https://www.blackgirlbytes.com") {
  const req = { method: "POST", headers: { origin }, body: JSON.stringify({visitor, view, slug}) };
  const res = {
    setHeader() {}, status(code) { this.code = code; return this; },
    end() { return this.code; }, json(data) { return data; }
  };
  return count(req, res);
}

test("invalid requests never create storage", async () => {
  assert.equal(await request(true, true, "missing"), 400);
  assert.equal(await request(true, false, undefined, "https://example.org"), 403);
  assert.equal(await request(true, true), 400);
  assert.equal(version, 0);
});

test("concurrent visits, repeat reads and separate article totals", async () => {
  const slug = "voice-latency";
  await Promise.all([request(true, true, slug), request(true, true, slug)]);
  await Promise.all([request(false, true, slug), request(true, true, "conversational-memory")]);
  assert.deepEqual(await request(false, false, slug), {visitors: 3, views: 3});
  assert.deepEqual(await request(false, false, "conversational-memory"), {visitors: 3, views: 1});
  assert.equal(version, 4);
});
