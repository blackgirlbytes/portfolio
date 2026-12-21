import migrated from "./migrated.json";

// Each entry points to a standalone HTML document with its own styles and media.
export const articles = [
  {
    slug: "voice-latency",
    title:
      "How I Made My Voice Agent Respond Faster with Jev and GPT-6.3 Astra",
    year: "2026",
    topic: "Voice AI",
    minutes: 4,
    cover: "cover.png",
  },
  {
    slug: "conversational-memory",
    title: "Managing Conversational Memory in My Voice-Powered Game",
    year: "2026",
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
