// Standalone posts bypass Next's metadata API. Only edit the exported HTML.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "parse5";
import sharp from "sharp";
import { pagesUrl, siteUrl } from "../lib/site-url.mjs";

const root = "out/writing";
const width = 1200, height = 630;
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

async function preview(dir) {
  const files = readdirSync(dir);
  const source = ["social", "cover"].flatMap(base =>
    ["png", "jpg", "jpeg", "webp"].map(ext => base + "." + ext)
  ).find(file => files.includes(file));
  if (!source) throw new Error(dir + " needs social.png or a cover image");
  const path = join(dir, source);
  const image = sharp(path);
  const info = await image.metadata();
  if (info.width === width && info.height === height && ["png", "jpeg"].includes(info.format) && statSync(path).size < 5000000)
    return [source, info.format];

  // Extend the artwork behind wide or tall covers so no lettering is cropped.
  const foreground = await image.clone().resize(width, height, { fit: "inside" }).png().toBuffer();
  await image.resize(width, height).blur(32).composite([{input: foreground}])
    .jpeg({quality: 92}).toFile(join(dir, "share.jpg"));
  return ["share.jpg", "jpeg"];
}

let count = 0;
for (const slug of readdirSync(root)) {
  const dir = join(root, slug);
  const path = join(dir, "index.html");
  if (!existsSync(path)) continue;
  const html = readFileSync(path, "utf8");
  const end = html.indexOf("</head>");
  if (end < 0) throw new Error(path + " needs a closing head tag");
  let head = html.slice(0, end).replaceAll(pagesUrl, siteUrl);
  const document = parse(head + "</head>", {sourceCodeLocationInfo: true});
  const nodes = document.childNodes.find(n => n.tagName === "html").childNodes.find(n => n.tagName === "head").childNodes;
  const meta = {};
  const remove = [];
  for (const node of nodes.filter(n => n.tagName === "meta")) {
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    const key = attrs.property || attrs.name;
    meta[key] = attrs.content;
    if (/^(og:(title|description|url|type|image(:.*)?)|twitter:(title|description|card|creator|image(:alt)?))$/.test(key))
      remove.push(node.sourceCodeLocation);
  }
  const title = meta["og:title"] || nodes.find(n => n.tagName === "title")?.childNodes[0]?.value.trim().replace(/\s+/g, " ");
  const description = meta["og:description"] || meta.description;
  if (!title || !description) throw new Error(path + " needs a title and description");
  const [file, format] = await preview(dir);
  const base = siteUrl + "writing/" + slug + "/";
  const image = base + file;
  const alt = meta["og:image:alt"] || title;
  const tags = {
    "og:type": "article", "og:title": title, "og:description": description,
    "og:url": base + "index.html", "og:image": image, "og:image:type": "image/" + format,
    "og:image:width": width, "og:image:height": height, "og:image:alt": alt,
    "twitter:card": "summary_large_image", "twitter:creator": "@blackgirlbytes",
    "twitter:title": title, "twitter:description": description, "twitter:image": image, "twitter:image:alt": alt,
  };
  for (const {startOffset, endOffset} of remove.reverse())
    head = head.slice(0, startOffset) + head.slice(endOffset);
  const markup = Object.entries(tags).map(([key, value]) =>
    '<meta ' + (key.startsWith("og:") ? "property" : "name") + '="' + key + '" content="' + escape(String(value)) + '">'
  ).join("\n");
  writeFileSync(path, head.trimEnd() + "\n" + markup + "\n" + html.slice(end));
  count++;
}
console.log("Prepared social previews for " + count + " articles.");
