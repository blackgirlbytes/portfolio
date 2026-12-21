const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");

// Isolated fixture. The only executable called codex here is the fake server.
function setup(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "article-audio-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(path.join(cwd, "out/writing"), { recursive: true });
  fs.symlinkSync(path.resolve("scripts"), path.join(cwd, "scripts"));
  const slugs = ["older", "recorded", "recent"];
  fs.writeFileSync(
    path.join(cwd, "out/writing/index.html"),
    slugs
      .map((slug) => `<a href="../writing/${slug}/index.html">Read</a>`)
      .join(""),
  );
  for (const [i, slug] of [...slugs, "essay"].entries()) {
    const dir = path.join(cwd, "public/writing", slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "index.html"),
      `<time datetime="2026-03-0${i + 1}"></time><h1>${slug}</h1><article><p>Hello friend!</p></article>`,
    );
    if (slug === "recorded")
      fs.writeFileSync(path.join(dir, "narration.mp3"), "fixture");
  }
  fs.symlinkSync(process.execPath, path.join(cwd, "node"));
  fs.writeFileSync(
    path.join(cwd, "codex"),
    `#!${process.execPath}
    require("node:readline").createInterface({input:process.stdin}).on("line",line=>{
      const {id,method,params}=JSON.parse(line)
      if(!id)return
      let result={thread:{id:"local"}}
      if(method==="mcpServer/tool/call"){
        const data={
          voices_list_mine:{voices:[{name:"Rizel",category:"cloned",voice_id:"test"}]},
          account_get_usage:{status:"active",current_overage:{amount:"0"},character_count:130500,character_limit:131000,next_character_count_reset_unix:4102444800},
          creative_generate_speech:{estimate:{credits:600,generations_count:1,needs_confirmation:false}}
        }
        if(params.tool==="creative_generate_speech"){
          require("node:fs").appendFileSync("requests",JSON.stringify(params.arguments)+"\\n")
        }
        result={structuredContent:data[params.tool]}
      }
      console.log(JSON.stringify({id,result}))
    })`,
    { mode: 0o700 },
  );
  return {
    cwd,
    run: (...args) =>
      execFileSync(process.execPath, ["scripts/narrate-batch.mjs", ...args], {
        cwd,
        encoding: "utf8",
        env: { PATH: cwd },
      }),
  };
}

test("Narration queue is newest first and excludes essays and existing audio", (t) => {
  const { run } = setup(t);
  assert.deepEqual(
    run()
      .trim()
      .split("\n")
      .map((row) => row.split(" ")[1]),
    ["recent", "older"],
  );
});
test("Insufficient balance only triggers a quote and the same month cannot run twice", (t) => {
  const { cwd, run } = setup(t);
  assert.match(run("--generate"), /500 available/);
  assert.match(
    run("--generate", "--monthly"),
    /No confirmed new billing period/,
  );
  const request = JSON.parse(
    fs.readFileSync(path.join(cwd, "requests"), "utf8"),
  );
  assert.equal(request.estimate_only, true);
  assert.equal(request.generations_count, 1);
});
