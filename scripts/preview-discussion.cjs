// Local only. No credentials or production writes. Restart to clear preview data.
const send = require("next/dist/compiled/send");
const {discuss, moderate} = require("../lib/discussion.cjs");
const state = new Map();
const store = {
  async list() { return {blobs:Array.from(state.keys(), pathname => ({pathname}))}; },
  async read(key) { return structuredClone(state.get(key) || {}); },
  async write(key, data, version) {
    if (state.get(key)?.version !== version) return false;
    state.set(key, {data,version:(version || 0)+1});
    return true;
  },
};
require("node:http").createServer(async (req,res) => {
  const path = new URL(req.url,"http://localhost").pathname;
  res.setHeader("Cache-Control","no-store");
  if (path === "/api/discussion/" || path === "/api/admin/") {
    if (req.headers.origin !== "http://127.0.0.1:4318") return res.writeHead(403).end();
    try {
      let body = "";
      for await (const chunk of req) body += chunk;
      const data = path === "/api/admin/" ? await moderate(JSON.parse(body),store) : await discuss(JSON.parse(body),"local",store);
      res.setHeader("Content-Type","application/json");
      return res.end(JSON.stringify(data));
    } catch (error) {
      return res.writeHead(error.status || 400).end();
    }
  }
  if (!path.startsWith("/portfolio/")) return res.writeHead(302,{Location:"/portfolio/"}).end();
  send(req,path.slice(10),{root:process.cwd()+"/out"})
    .on("error",e=>res.writeHead(e.status||404).end())
    .on("directory",()=>res.writeHead(301,{Location:path+"/"}).end()).pipe(res);
}).listen(4318,"127.0.0.1");
