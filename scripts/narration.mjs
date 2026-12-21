// Run after the static build. Only the technical archive is eligible.
import fs from "node:fs";
import domino from "@mixmark-io/domino";

const read = (path) => domino.createDocument(fs.readFileSync(path, "utf8"));
const clean = (node) => node.textContent.replace(/\s+/g, " ").trim();
const slugs = new Set();
for (const link of read("out/writing/index.html").querySelectorAll("a[href]")) {
  const slug = link
    .getAttribute("href")
    .match(/(?:^|\/)writing\/([\w-]+)\/index\.html$/)?.[1];
  if (slug) slugs.add(slug);
}
if (!slugs.size) throw Error("Build the technical archive first");
// Audio-only reading of the diagram, code example and selected answers.
function readLatency(script) {
  return script
    .replace(
      /🎙.*Character moves/,
      "I speak. Deepgram Nova three converts speech to text. Pipecat collects conversation history and current restaurant state. GPT-6.3 Astra interprets my instructions and generates a list of actions. Game engine validates the requested actions. Character moves.",
    )
    .replace(
      "understand:",
      "understand: Actions. Do, seat. Table, three. Guest, one.",
    )
    .replace(
      "Every millisecond counts",
      "Every millisecond counts.\n\nA seating request took 2171 ms with Astra and 784 ms with Jev before the first movement.",
    )
    .replaceAll("GPT-6.3", "G P T six point three")
    .replaceAll("LLMContext", "L L M Context")
    .replaceAll("LLM", "L L M")
    .replaceAll(" ms", " milliseconds")
    .replaceAll("1.16", "one point sixteen")
    .replace(/^☐ .*\n\n/gm, "")
    .replaceAll("☑ ", "")
    .replaceAll("1,703", "seventeen hundred and three");
}

const requested = process.argv[2];
if (requested && !slugs.has(requested))
  throw Error("Unknown technical article");
let total = 0;
for (const slug of requested ? [requested] : slugs) {
  const doc = read("public/writing/" + slug + "/index.html");
  const body =
    doc.querySelector("article .copy") || doc.querySelector("article");
  for (const el of body.querySelectorAll(
    "script,style,button,svg,pre,video,audio,iframe,nav,[hidden]",
  ))
    el.remove();
  const blocks = [clean(doc.querySelector("h1"))];
  for (const el of body.querySelectorAll(
    "h2,h3,h4,h5,h6,p,li,figcaption,blockquote,tr",
  )) {
    if (el.parentElement.closest("li,blockquote,tr,figcaption")) continue;
    const line =
      el.localName === "tr"
        ? Array.from(el.children, clean).join(", ")
        : clean(el);
    if (line) blocks.push(line);
  }
  const script = blocks.join("\n\n");
  total += script.length;
  if (requested)
    console.log(slug === "voice-latency" ? readLatency(script) : script);
  else console.log(slug, script.length);
}
if (!requested)
  console.log(
    slugs.size,
    "articles,",
    total,
    "characters before pronunciation edits",
  );
