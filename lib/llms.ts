import { existsSync } from "node:fs";
import { recommendations } from "./recommendations";
import { bio } from "./bio";
import { collections } from "./collections";
import bluesky from "./bluesky.json";
import { skillInstall, skillRepo } from "./skill";
import recordings from "./recordings.json";
import { contact, workTabs, type ContentItem, type WorkTab } from "@/lib/content";

import { siteUrl } from "./site-url.mjs";

export const SITE_URL = siteUrl;

const HIGHLIGHTS_PER_SECTION = 5;
const media: Record<string, { image?: string; audio?: string }> = recordings;
const threads: Record<string, string[]> = bluesky;

export const profile = {
  name: "Rizèl Scarlett",
  tagline: "Developer relations leader and Staff Developer Advocate at Deepgram, specializing in voice AI, agentic engineering, and MCP.",
  summary: "Rizèl Scarlett is a Staff Developer Advocate at Deepgram. She previously led Developer Relations at Entire and Open Source Developer Relations at Block, and worked on developer advocacy at GitHub. She founded Voice AI Club, a Discord community for voice AI builders, and BlackRel, a community for Black Developer Relations professionals. She also created the Voice Agent Best Practices skill for coding agents.",
  topics: [
    "Voice AI and conversational agents",
    "Developer Relations and developer advocacy",
    "AI coding agents and agentic engineering",
    "Model Context Protocol (MCP) and MCP Apps",
    "goose, Block's open source AI agent",
    "Entire and agent session history",
    "GitHub Copilot and prompt engineering",
    "Open source contribution and maintenance",
    "Technical writing and conference speaking",
  ],
  resources: [
    ["Portfolio", SITE_URL],
    ["About", SITE_URL + "about/"],
    ["Recommendations", SITE_URL + "about/#recommendations"],
    ["Speaker kit and bios", SITE_URL + "about/#speaker"],
    ["Headshot", SITE_URL + "rizel.png"],
    ["Résumé PDF", SITE_URL + "Rizel-Scarlett-Resume.pdf"],
    ["Interactive résumé", SITE_URL + "about/#resume"],
  ],
  profiles: [
    ["GitHub", contact.githubHref],
    ["LinkedIn", contact.linkedin],
    ["Threads", contact.threads],
    ["Bluesky", contact.bluesky],
    ["X", "https://x.com/blackgirlbytes"],
    ["Instagram", "https://instagram.com/blackgirlbytes"],
    ["dev.to", "https://dev.to/blackgirlbytes"],
    ["goose blog author page", "https://goose-docs.ai/blog/authors/rizel"],
    ["The Agent Whisperer newsletter (LinkedIn)", "https://www.linkedin.com/newsletters/the-agent-whisperer-7456853816626483200/"],
  ],
} as const;

type Entry = ContentItem & { source: string };

function entries(tab: WorkTab): Entry[] {
  return tab.groups.flatMap((group) => group.items.map((item) => ({ ...item, source: group.label })));
}

function line(entry: Entry): string {
  const details = [entry.source, entry.meta, entry.year].filter(Boolean).join(", ");
  const description = entry.description ? ` ${entry.description}` : "";
  const url = new URL(entry.href, SITE_URL);
  const links = [];
  const slug = entry.href.match(/^\.\/writing\/([^/]+)\/index\.html$/)?.[1];
  if (slug) {
    links.push(`[Markdown](${new URL("index.md", url)})`);
    if (existsSync(`public/writing/${slug}/narration.mp3`)) {
      links.push(`[AI narration](${new URL("narration.mp3", url)})`);
    }
    for (const id of threads[slug] ?? []) {
      links.push(`[Bluesky discussion](${contact.bluesky}/post/${id})`);
    }
  }
  const audio = media[entry.href]?.audio;
  if (audio) links.push(`[Podcast audio](${audio})`);
  const extras = links.length ? ` (${links.join(" · ")})` : "";
  return `- [${entry.title}](${url})${extras}: ${details}.${description}`;
}

export function endorsements(preview = false): string[] {
  return recommendations.flatMap(({ name, role, paragraphs, excerpt, post, personalMessage }) => [
    "",
    `### ${name} — ${role}`,
    "",
    personalMessage ? "Adapted from a personal message with permission." :
      `[Source on ${post ? "X" : "LinkedIn"}](${post ?? contact.linkedin + "details/recommendations/"})`,
    "",
    (preview ? excerpt.split("\n\n") : paragraphs ?? [excerpt]).map(text => `> ${text}`).join("\n>\n"),
  ]);
}

export function markdownPage(path: string, title: string, ...sections: string[]) {
  const body = [`# ${title}`, `[Read on the website](${SITE_URL}${path})`, ...sections];
  return new Response(body.filter(Boolean).join("\n\n") + "\n", {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

export function pageAlternates(url: string) {
  return { canonical: url, types: { "text/markdown": url + "index.md" } };
}

export function workList(id: string, limit?: number) {
  const tab = workTabs.find(tab => tab.id === (id === "essays" ? "devrel" : id));
  if (!tab) throw new Error("Unknown collection " + id);
  return entries(tab).slice(0, limit).map(line).join("\n");
}

export const pageDirectory = [
  ["Portfolio", ""], ["About and résumé", "about/"], ["Products", "products/"],
  ...Object.entries(collections).map(([path, [label]]) => [label, path + "/"]),
].map(([label, path]) => `- [${label}](${SITE_URL}${path}) ([Markdown](${SITE_URL}${path}index.md))`).join("\n");

export const heard = `[Heard](${SITE_URL}products/) provides live captions, searchable transcripts, and real-time dubbing. Use the [web app](https://live-captions-zeta.vercel.app/) or [Chrome extension](https://chromewebstore.google.com/detail/bhjajpmmbgcnjpcdffhjnaidldoideia) with a Deepgram API key. [Source code](https://github.com/blackgirlbytes/live-captions)`;

export const skill = {
  intro: `[Voice Agent Best Practices](${skillRepo}) is an agent skill created by Rizèl Scarlett that helps coding agents design, review, and debug voice agents. It packages the guidance in [Kwindla Hultman Kramer’s voice AI primer](https://voiceaiandvoiceagents.com/).`,
  install: "```bash\n" + skillInstall + "\n```",
  links: `[How I built and tested it](${SITE_URL}writing/voice-agent-best-practices/index.md)`,
};

export const voiceClub = `[Voice AI Club](${contact.discord}) is a Discord community, founded by Rizèl Scarlett, for voice AI builders and the curious. Members talk shop and share what they’re building. It is open to any stack and any company.`;

function header(): string[] {
  const counts = workTabs.map((tab) => `${entries(tab).length} ${tab.label.toLowerCase()}`).join(", ");
  return [
    `# ${profile.name}`,
    "",
    `> ${profile.tagline}`,
    "",
    profile.summary,
    "",
    `Body of work listed here: ${counts}.`,
    "",
    `[Articles and essays RSS feed](${SITE_URL}feed.xml)`,
    "",
    "Selected posts include AI narration using Rizèl’s cloned voice. Article pages support comments, likes, view counts, and sharing to X, LinkedIn, Bluesky, and Threads. Related Bluesky conversations appear when available.",
    "",
    "## Portfolio",
    "",
    heard,
    "",
    skill.intro + " " + skill.links,
    "",
    skill.install,
    "",
    voiceClub,
    "",
    pageDirectory,
    "",
    "## Topics",
    "",
    ...profile.topics.map((topic) => `- ${topic}`),
    "",
    "## About and resources",
    "",
    ...profile.resources.map(([label, href]) => `- [${label}](${href})`),
    "",
    "## Profiles",
    "",
    ...profile.profiles.map(([label, href]) => `- [${label}](${href})`),
  ];
}

export function llmsTxt(): string {
  const sections = workTabs.flatMap((tab) => [
    "",
    `## ${tab.label}`,
    "",
    ...entries(tab).slice(0, HIGHLIGHTS_PER_SECTION).map(line),
  ]);
  return [
    ...header(),
    ...sections,
    "",
    "## Optional",
    "",
    `- [Full portfolio and recommendations](${SITE_URL}llms-full.txt): biography, recommendations, articles, audio, talks, videos, podcasts, live streams, and open source contributions.`,
    "",
  ].join("\n");
}

export function llmsFullTxt(): string {
  const sections = workTabs.flatMap((tab) => {
    const all = entries(tab);
    return ["", `## ${tab.label} (${all.length})`, "", ...all.map(line)];
  });
  return [
    ...header(),
    "",
    "## Biography",
    "",
    bio.join("\n\n"),
    "",
    "## Recommendations",
    ...endorsements(),
    ...sections,
    "",
  ].join("\n");
}
