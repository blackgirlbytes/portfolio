import migrated from "./migrated.json";

// Each entry points to a standalone HTML document with its own styles and media.
export const articles = [
  {
    slug: "voice-agents-in-persistent-sandboxes",
    title: "Running Voice Agents in Persistent Sandboxes",
    date: "2026-12-23",
    topic: "Voice AI",
    minutes: 8,
    cover: "cover.png",
  },
  {
    slug: "voice-latency",
    title:
      "How I Made My Voice Agent Respond Faster with Jev and GPT-6.3 Astra",
    date: "2026-12-18",
    topic: "Voice AI",
    minutes: 4,
    cover: "cover.png",
  },
  {
    slug: "conversational-memory",
    title: "Managing Conversational Memory in My Voice-Powered Game",
    date: "2026-12-16",
    topic: "Pipecat",
    minutes: 4,
    cover: "cover.png",
  },
].map((article) => ({
  ...article,
  href: `./writing/${article.slug}/index.html`,
}));

export const archive = migrated.map((post) => ({
  ...post,
  href: `./writing/${post.slug}/index.html`,
  image: `./writing/${post.slug}/${post.cover ?? "cover.svg"}`,
}));

export const matLeave = archive.filter((post) => post.slug.startsWith("mat-leave-"));
