const test = require("node:test");
const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
const {discuss, moderate} = require("../lib/discussion.cjs");
function setup() {
  const records = new Map();
  const store = {
    async list() { return {blobs:Array.from(records.keys(), pathname => ({pathname}))}; },
    async read(key) { return structuredClone(records.get(key) || {}); },
    async write(key, data, version) {
      if (records.get(key)?.version !== version) return false;
      records.set(key, {data,version:(version || 0)+1});
      return true;
    },
  };
  const slug = "voice-latency", token = randomUUID();
  return {call:(action,extra={}) => discuss({slug,token,action,...extra},"test",store),
    admin:(action,id) => moderate({action,slug,id},store)};
}

test("concurrent and repeated likes, undo and article isolation",async () => {
  const {call} = setup();
  await Promise.all([call("like"),call("like",{token:randomUUID()})]);
  assert.deepEqual(await call("like"),{likes:2,liked:true,comments:[]});
  assert.equal((await call("read",{slug:"conversational-memory"})).likes,0);
  assert.equal((await call("unlike")).likes,1);
  assert.equal((await call("unlike")).liked,false);
});
test("publish by default, deduplicate retries, hide and restore", async () => {
  const {call,admin} = setup();
  const message = "<script>test</script> See https://example.org";
  const send = () => call("comment",{name:"",message});
  assert.equal((await send()).published,true);
  const result = await send();
  assert.equal(result.comments.length,1);
  const [comment] = result.comments;
  assert.deepEqual(comment,{date:comment.date,message,name:"Anonymous"});
  const [{id}] = (await admin("list")).comments;
  await admin("hide",id);
  assert.deepEqual((await call("read")).comments,[]);
  await admin("approve",id);
  assert.deepEqual((await call("read")).comments,[comment]);
  await admin("remove",id);
  assert.deepEqual((await admin("list")).comments,[]);
});
test("suspected spam is private until published",async () => {
  const {call,admin} = setup();
  const result = await call("comment",{name:"Alex",message:"Buy followers now!"});
  assert.equal(result.published,false);
  assert.deepEqual(result.comments,[]);
  const [held] = (await admin("list")).comments;
  assert.ok(held.reason);
  assert.equal(held.reader,undefined);
  await admin("approve",held.id);
  assert.equal((await call("read")).comments.length,1);
});
test("reject invalid slugs, spam and excessive submissions",async () => {
  const {call} = setup();
  await assert.rejects(call("read",{slug:"../x"}),{status:400});
  const args = {name:"Alex",message:"Hi"};
  for (const data of [{message:" "},{message:"a".repeat(2001)},{website:"spam"}])
    await assert.rejects(call("comment",{...args,...data}),{status:400});
  for (let i=0;i<4;i++) await call("comment",{...args,message:"Hi " + i});
  await assert.rejects(call("comment",args),{status:429});
});
