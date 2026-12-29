const {get, head, BlobNotFoundError} = require("@vercel/blob");

// get() returns a weak ETag once a response is large enough to be compressed, and
// ifMatch rejects it. Take the ETag from head() instead. Reading it before the
// content means a write in between fails the precondition and is retried.
async function readJson(key) {
  let etag;
  try {
    ({etag} = await head(key));
  } catch (error) {
    if (error instanceof BlobNotFoundError) return {};
    throw error;
  }
  const result = await get(key, {access:"private", useCache:false});
  if (!result) return {};
  return {data:await new Response(result.stream).json(), etag};
}

module.exports = {readJson};
