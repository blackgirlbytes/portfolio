const test = require("node:test");
const assert = require("node:assert/strict");
const {ServerResponse} = require("node:http");
const {randomBytes} = require("node:crypto");
const admin = require("../api/admin");
const origin = "https://www.blackgirlbytes.com";
async function run(url, cookie="", method="GET", source=origin) {
  const req = {url,method,body:{action:"logout"},headers:{host:"www.blackgirlbytes.com",origin:source,cookie,"x-portfolio":"moderate"}};
  const res = new ServerResponse(req);
  res.status = status => { res.statusCode=status; return res; };
  res.json = data => res.end(JSON.stringify(data));
  await admin(req,res);
  const set = [res.getHeader("set-cookie")].flat()[0];
  return {code:res.statusCode, location:res.getHeader("location"),cookie:set?.split(";")[0]};
}
test("GitHub login restricts owner, checks state and prevents cross-origin writes",async t => {
  process.env.ADMIN_SESSION_SECRET=randomBytes(32).toString("hex");
  process.env.ADMIN_GITHUB_ID="test";
  process.env.ADMIN_GITHUB_SECRET="mock";
  let owner = 123;
  t.mock.method(global,"fetch", async url => Response.json(url.includes("access_token") ? {access_token:"mock"} : {id:owner}));
  const path = "/api/admin/";
  assert.equal((await run(path,"","POST")).code,401);
  const auth = await run(path+"?login");
  const state = new URL(auth.location).searchParams.get("state");
  assert.ok(state);
  assert.equal((await run(path+"?code=test&state=wrong",auth.cookie)).location,"/admin/?denied");
  const callback = path+"?code=test&state="+state;
  assert.equal((await run(callback,auth.cookie)).location,"/admin/?denied");
  owner = 22990146;
  const login = await run(callback,auth.cookie);
  assert.equal(login.location,"/admin/");
  assert.equal((await run(path,login.cookie,"POST","https://example.org")).code,403);
  assert.equal((await run(path,login.cookie,"POST")).code,200);
});
