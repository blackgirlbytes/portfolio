const {get, put, BlobPreconditionFailedError} = require("@vercel/blob");
const {createHash, randomUUID} = require("node:crypto");
const slugs = new Set(["voice-agents-in-persistent-sandboxes", "voice-latency", "conversational-memory", ...require("./migrated.json").map(x => x.slug)]);
const hash = text => createHash("sha256").update(text).digest("hex");
const fail = status => { throw Object.assign(Error("Discussion request failed"), {status}); };

const storage = {
  list:require("@vercel/blob").list,
  async read(key) {
    const result = await get(key, {access:"private", useCache:false});
    if (!result) return {};
    return {data:await new Response(result.stream).json(), version:result.blob.etag};
  },
  async write(key, data, version) {
    try {
      await put(key, JSON.stringify(data), {
        access:"private", contentType:"application/json", addRandomSuffix:false,
        ...(version ? {allowOverwrite:true, ifMatch:version} : {allowOverwrite:false}),
      });
      return true;
    } catch (error) {
      if (version && !(error instanceof BlobPreconditionFailedError)) throw error;
      return false;
    }
  }
};

async function update(slug, change, store = storage) {
  if (!slugs.has(slug)) fail(400);
  const key = "discussion/" + slug + ".json";
  for (let i = 0; i < 6; i++) {
    const {data = {likes:{}, comments:[], limits:{}}, version} = await store.read(key);
    if (!change(data) || await store.write(key, data, version)) return data;
    await new Promise(resolve => setTimeout(resolve, 40 + Math.random() * 100));
  }
  fail(503);
}

// Prefer publication. A single link, code snippets and anonymous names are normal here.
function reviewReason(name, message) {
  const text = (name + " " + message).normalize("NFKC").replace(/[\u200b-\u200d\ufeff]/g,"");
  if ((text.match(/(?:https?:\/\/|www\.)/gi) || []).length >= 4) return "Many links";
  if (/https?:\/\/|www\./i.test(name)) return "Link in display name";
  if (/\b(?:buy (?:followers|backlinks)|guaranteed (?:returns|profits)|earn \$?\d+ (?:daily|per day)|contact (?:me|us) on (?:telegram|whatsapp))\b/i.test(text)) return "Possible solicitation";
  if (/(.{16,}?)\1{3}/iu.test(text)) return "Repeated text";
  return "";
}

async function discuss({slug, action, token, name, message, website}, ip, store) {
  if (!["read","like","unlike","comment"].includes(action) ||
      typeof token !== "string" || !/^[a-f0-9-]{36}$/.test(token)) fail(400);
  if (action === "comment" && (website || typeof name !== "string" || name.length > 60 ||
      typeof message !== "string" || !message.trim() || message.length > 2000)) fail(400);
  const reader = hash(slug + token);
  let result = {};
  const data = await update(slug, state => {
    if (action === "read") return false;
    const comment = action === "comment";
    if (!comment && Boolean(state.likes[reader]) === (action === "like")) return false;
    const now = Date.now();
    // Short-lived, article-specific rate buckets. Never persist the address itself.
    const bucket = hash(slug + ip + comment + Math.floor(now / 86400000));
    for (const [key, window] of Object.entries(state.limits)) {
      if (window.until <= now) delete state.limits[key];
    }
    const limit = state.limits[bucket] ||= {until:now + 600000, count:0};
    if (++limit.count > (comment ? 4 : 40)) fail(429);
    if (comment) {
      const reason = reviewReason(name, message);
      const duplicate = state.comments.find(c => c.reader === reader && c.message === message.trim() &&
        now - Date.parse(c.date) < 600000);
      result = {published:duplicate ? duplicate.approved : !reason};
      if (duplicate) return false;
      if (reason && state.comments.filter(c => !c.approved).length >= 100) fail(429);
      state.comments.push({id:randomUUID(), name:name.trim() || "Anonymous", message:message.trim(),
        date:new Date().toISOString(), reader, approved:!reason, reason});
    } else if (action === "like") state.likes[reader] = true;
    else delete state.likes[reader];
    return true;
  }, store);
  return {...result, likes:Object.keys(data.likes).length, liked:!!data.likes[reader],
    comments:data.comments.filter(c => c.approved).map(({name,message,date}) => ({name,message,date}))};
}

async function moderate({action,slug,id},store = storage) {
  if (action === "list") {
    const rows = [];
    let likes = 0;
    let cursor;
    do {
      const page = await store.list({prefix:"discussion/",cursor});
      const keys = page.blobs.map(b => b.pathname.slice("discussion/".length,-5)).filter(s => slugs.has(s));
      for (let i=0; i<keys.length; i+=8) {
        await Promise.all(keys.slice(i,i+8).map(async slug => {
          const data = await update(slug, () => false, store);
          likes += Object.keys(data.likes).length;
          for (const {id,name,date,message,approved,reason} of data.comments) {
            rows.push({slug,id,name,date,message,approved,reason});
          }
        }));
      }
      cursor = page.cursor;
    } while (cursor);
    return {likes, comments:rows.sort((a,b) => b.date.localeCompare(a.date))};
  }
  if (!["approve","hide","remove"].includes(action) || !id) fail(400);
  await update(slug, data => {
    const comment = data.comments.find(c => c.id === id);
    if (!comment) fail(404);
    if (action === "remove") data.comments.splice(data.comments.indexOf(comment),1);
    else {
      comment.approved = action === "approve";
      comment.reason = comment.approved ? "" : "Hidden by you";
    }
    return true;
  },store);
  return {ok:true};
}

module.exports = {discuss, update, moderate};
