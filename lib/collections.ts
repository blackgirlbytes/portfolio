export const collections = {
  writing: ["Technical articles", "Technical articles on voice AI, developer tools, and open source.", "writing/voice-latency/cover.png"],
  speaking: ["Speaking", "Conference talks, courses, and demos by Rizèl Scarlett.", "github-universe.jpg"],
  "open-source": ["Open source", "Contributions to goose, Entire, and GitHub developer tools.", "writing/how-i-added-goose-as-an-external-agent-to-entire/cover.webp"],
  podcasts: ["Podcasts", "Conversations about AI, open source, and careers in tech.", "recordings/show38.webp"],
  streams: ["Livestreams", "Live coding and interviews with developers at Block and GitHub.", "recordings/BSLreyGwgWo.webp"],
  essays: ["Essays", "Personal writing on developer relations, leadership, and motherhood.", "writing/how-to-learn-in-public/cover.webp"],
} as const;

export type Collection = keyof typeof collections;
export const directory: Collection[] = ["writing", "open-source", "podcasts", "streams", "essays"];
