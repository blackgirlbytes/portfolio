// Explicit local operation, never run at build time. Default is a free inventory.
import fs from "node:fs";
import { spawn, execFileSync as exec } from "node:child_process";
import { createInterface } from "node:readline";
import { createHash } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import domino from "@mixmark-io/domino";

const read = (path) => fs.readFileSync(path, "utf8");
const json = (path) => JSON.parse(read(path));
const write = (path, data) => {
  fs.writeFileSync(path + ".tmp", JSON.stringify(data), { mode: 0o600 });
  fs.renameSync(path + ".tmp", path);
};
const dir = ".narration";
const monthly = process.argv.includes("--monthly");
const ledger = dir + "/budget.json";
const list = exec("node", ["scripts/narration.mjs"], { encoding: "utf8" })
  .trim()
  .split("\n")
  .slice(0, -1);
const inventory = list
  .map((row) => {
    const [slug, size] = row.split(" ");
    const folder = "public/writing/" + slug;
    const doc = domino.createDocument(read(folder + "/index.html"));
    const date =
      doc.querySelector('meta[property="article:published_time"]')?.content ||
      doc.querySelector("time[datetime]")?.getAttribute("datetime");
    if (!Date.parse(date)) throw Error("Missing publication date for " + slug);
    return { slug, folder, date: date.slice(0, 10), size: Number(size) };
  })
  .sort((a, b) => b.date.localeCompare(a.date));
const queue = inventory.filter(
  (p) => !fs.existsSync(p.folder + "/narration.mp3"),
);
if (!process.argv.includes("--generate")) {
  for (const p of queue) console.log(p.date, p.slug, p.size);
  process.exit(0);
}
if (!queue.length) process.exit(0);
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const lock = dir + "/lock";
fs.writeFileSync(lock, String(process.pid), { flag: "wx" });
process.on("exit", () => fs.unlinkSync(lock));
const child = spawn("codex", ["app-server"], {
  stdio: ["pipe", "pipe", "ignore"],
});
let id = 0;
const pending = new Map();
createInterface({ input: child.stdout }).on("line", (line) => {
  const msg = JSON.parse(line);
  pending.get(msg.id)?.(msg);
});
async function call(method, params) {
  const key = ++id;
  const response = await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(Error("Timeout: " + method)),
      120000,
    );
    pending.set(key, (msg) => {
      clearTimeout(timeout);
      pending.delete(key);
      resolve(msg);
    });
    child.stdin.write(JSON.stringify({ method, params, id: key }) + "\n");
  });
  if (response.error) throw Error(response.error.message);
  return response.result;
}
let threadId;
async function invoke(tool, args = {}, attempt = 0) {
  const r = await call("mcpServer/tool/call", {
    threadId,
    server: "elevenlabs",
    tool,
    arguments: args,
  });
  if (
    r.isError &&
    /"status_code":\s*429/.test(r.content[0].text) &&
    attempt < 5 &&
    args.estimate_only !== false
  ) {
    console.log("Rate limit, waiting before", tool);
    await sleep(30000 * (1 + attempt));
    return invoke(tool, args, attempt + 1);
  }
  if (r.isError)
    throw Error(
      tool +
        " " +
        r.content[0].text.replace(/https?:\S+/g, "[url]").slice(0, 200),
    );
  return r.structuredContent || JSON.parse(r.content[0].text);
}
function split(slug) {
  const script = exec("node", ["scripts/narration.mjs", slug], {
    encoding: "utf8",
  })
    .trim()
    .replace(/https?:\/\/[^\s]+/g, (url) => url.split("/")[2])
    .replaceAll("LLMContext", "L L M Context")
    .replace(
      /\b(LLM|MCP|CLI|API|SDK|RAG|TTS|STT|PR|URL|IDE|GPT)(s?)\b/g,
      (_, term, s) => term.split("").join(" ") + s,
    );
  const chunks = [];
  let rest = script;
  while (rest.length > 2950) {
    const goal = Math.ceil(rest.length / Math.ceil(rest.length / 2700));
    let cut = rest.lastIndexOf("\n\n", goal + 220);
    if (cut < goal - 450) cut = rest.lastIndexOf(". ", goal + 220) + 1;
    if (cut < goal - 450) cut = rest.lastIndexOf(" ", goal);
    if (cut <= 0) throw Error("Unsplit text: " + slug);
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return [...chunks, rest];
}
async function finish(job) {
  for (let n = 0; n < 100; n++) {
    await sleep(n === 0 ? 26000 : 13000);
    const result = await invoke("creative_get_flow_run_status", json(job.path));
    if (result.has_failures) throw Error("Failed generation " + job.path);
    if (!result.all_completed) continue;
    const g = result.generations[0];
    const response = await fetch(g.content_url, {
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw Error("Download " + response.status);
    fs.writeFileSync(
      job.mp3 + ".tmp",
      Buffer.from(await response.arrayBuffer()),
    );
    const duration = Number(
      exec("ffprobe", [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "csv=p=0",
        job.mp3 + ".tmp",
      ]),
    );
    if (!(duration > 0 && Math.abs(duration - g.duration_secs) < 2))
      throw Error("Invalid audio " + job.path);
    fs.renameSync(job.mp3 + ".tmp", job.mp3);
    console.log(
      "Received",
      job.path,
      Math.round(duration) + "s",
      Math.round(g.price.credits) + " credits",
    );
    return;
  }
  throw Error("Pending " + job.path);
}
function assemble(post, jobs) {
  const parts = jobs.map((j) => j.mp3.split("/").pop());
  fs.writeFileSync(
    dir + "/files",
    parts.map((name) => "file '" + name + "'").join("\n"),
  );
  const target = post.folder + "/narration.mp3";
  exec("ffmpeg", [
    "-loglevel",
    "fatal",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    dir + "/files",
    "-c",
    "copy",
    dir + "/merged.mp3",
  ]);
  exec("ffmpeg", [
    "-v",
    "error",
    "-xerror",
    "-i",
    dir + "/merged.mp3",
    "-f",
    "null",
    "-",
  ]);
  fs.renameSync(dir + "/merged.mp3", target);
  console.log("Ready", post.slug);
}
async function run() {
  await call("initialize", {
    clientInfo: { name: "portfolio-narration", version: "1" },
    capabilities: { experimentalApi: true },
  });
  child.stdin.write('{"method":"initialized"}\n');
  threadId = (await call("thread/start", { ephemeral: true })).thread.id;
  await call("mcpServerStatus/list", { threadId, serverName: "elevenlabs" });
  const voices = (await invoke("voices_list_mine")).voices.filter(
    (v) =>
      v.name === "Rizel" && v.category === "cloned" && !v.needs_verification,
  );
  if (voices.length !== 1) throw Error("Check Rizel clone");
  const initial = await invoke("account_get_usage");
  const reset = initial.next_character_count_reset_unix;
  const cap = Math.min(131000, initial.character_limit);
  const previous = fs.existsSync(ledger) ? json(ledger) : null;
  if (
    monthly &&
    (!previous || reset <= previous.reset || Date.now() < previous.reset * 1000)
  ) {
    console.log("No confirmed new billing period. No generations requested.");
    return;
  }
  if (
    !Number.isFinite(initial.character_count) ||
    !Number.isFinite(cap) ||
    !Number.isFinite(reset)
  )
    throw Error("Missing usage data");
  let reserved = Math.max(
    initial.character_count,
    previous?.reset === reset ? previous.reserved : 0,
  );
  write(ledger, { reset, reserved });
  const active = new Set();
  const errors = [];
  function schedule(job) {
    const task = finish(job)
      .catch((e) => errors.push(e))
      .finally(() => active.delete(task));
    active.add(task);
  }
  const articles = [];
  try {
    for (const post of queue) {
      const chunks = split(post.slug);
      const jobs = chunks.map((prompt, i) => {
        const args = {
          prompt,
          model_id: "eleven_multilingual_v2",
          voice_id: voices[0].voice_id,
          generations_count: 1,
        };
        const hash = createHash("sha256")
          .update(JSON.stringify(args))
          .digest("hex")
          .slice(0, 12);
        const path = dir + "/" + post.slug + "-" + i + "-" + hash;
        return { args, path, mp3: path + ".mp3" };
      });
      const usage = await invoke("account_get_usage");
      reserved = Math.max(reserved, usage.character_count);
      if (
        !(
          usage.status === "active" &&
          usage.next_character_count_reset_unix === reset &&
          reset * 1000 > Date.now() &&
          Number(usage.current_overage.amount) === 0 &&
          usage.character_limit >= cap
        )
      )
        throw Error("Verify allowance");
      const fresh = jobs.filter((j) => !fs.existsSync(j.path));
      for (const j of fresh) {
        const { estimate } = await invoke("creative_generate_speech", {
          ...j.args,
          estimate_only: true,
        });
        if (
          !(
            estimate?.credits > 0 &&
            estimate.generations_count === 1 &&
            !estimate.needs_confirmation
          )
        )
          throw Error("Check quote " + JSON.stringify(estimate));
        j.cost = Math.ceil(estimate.credits);
      }
      const cost = fresh.reduce((sum, j) => sum + j.cost, 0);
      console.log(
        post.date,
        post.slug,
        cost,
        "quoted,",
        cap - reserved,
        "available",
      );
      if (!(reserved + cost + 250 <= cap)) break;
      articles.push({ post, jobs });
      for (const job of jobs) {
        if (fs.existsSync(job.mp3)) continue;
        if (active.size >= 4) await Promise.race(active);
        if (errors.length) throw errors[0];
        if (!fs.existsSync(job.path)) {
          const current = await invoke("account_get_usage");
          reserved = Math.max(reserved, current.character_count);
          if (
            !(
              current.next_character_count_reset_unix === reset &&
              Date.now() < reset * 1000 &&
              reserved + job.cost + 250 <=
                Math.min(cap, current.character_limit)
            )
          )
            throw Error("Budget changed");
          // Usage reports can lag. Reserve before sending, even if the response is lost.
          reserved += job.cost;
          write(ledger, { reset, reserved });
          write(job.path, { pending: true });
          const { flow_id, session_ids } = await invoke(
            "creative_generate_speech",
            { ...job.args, estimate_only: false },
          );
          if (!flow_id || session_ids?.length !== 1)
            throw Error("Check pending receipt");
          write(job.path, { flow_id, session_ids });
        }
        if (!json(job.path).session_ids)
          throw Error("Reconcile before retry: " + job.path);
        schedule(job);
      }
      for (const a of articles)
        if (!a.done && a.jobs.every((j) => fs.existsSync(j.mp3))) {
          assemble(a.post, a.jobs);
          a.done = true;
        }
    }
  } finally {
    await Promise.all(active);
    for (const a of articles)
      if (!a.done && a.jobs.every((j) => fs.existsSync(j.mp3)))
        assemble(a.post, a.jobs);
  }
  if (errors.length) throw errors[0];
  console.log(
    "Used",
    (await invoke("account_get_usage")).character_count,
    "of",
    cap,
  );
}
try {
  await run();
} finally {
  child.kill();
}
