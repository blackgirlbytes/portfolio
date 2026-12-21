import { contact, workTabs, type ContentItem, type WorkTab } from "@/lib/content";

import { siteUrl } from "./site-url.mjs";

export const SITE_URL = siteUrl;

const HIGHLIGHTS_PER_SECTION = 5;

export const profile = {
  name: "Rizèl Scarlett",
  tagline: "Developer relations leader and Staff Developer Advocate at Deepgram, specializing in voice AI, agentic engineering, and MCP.",
  summary: "Rizèl Scarlett is a Staff Developer Advocate at Deepgram. She previously led Developer Relations at Entire and Open Source Developer Relations at Block, and worked on developer advocacy at GitHub. She founded BlackRel, a community for Black Developer Relations professionals.",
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
  profiles: [
    ["Portfolio", SITE_URL],
    ["About", SITE_URL + "about/"],
    ["Interactive résumé", SITE_URL + "about/#resume"],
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
  const markdown = entry.href.startsWith("./writing/") && entry.href.endsWith("/index.html")
    ? ` ([Markdown](${new URL(entry.href, SITE_URL).href.replace(/index\.html$/, "index.md")}))`
    : "";
  return `- [${entry.title}](${new URL(entry.href,SITE_URL).href})${markdown}: ${details}.${description}`;
}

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
    "## Topics",
    "",
    ...profile.topics.map((topic) => `- ${topic}`),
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
    `- [Full list of all work](${SITE_URL}llms-full.txt): every article, talk, video, podcast, live stream, and open source contribution.`,
    "",
  ].join("\n");
}

export function llmsFullTxt(): string {
  const sections = workTabs.flatMap((tab) => {
    const all = entries(tab);
    return ["", `## ${tab.label} (${all.length})`, "", ...all.map(line)];
  });
  return [...header(), ...sections, ""].join("\n");
}
