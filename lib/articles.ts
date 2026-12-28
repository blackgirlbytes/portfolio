import recent from "./recent-articles.json";
import migrated from "./migrated.json";

// Each entry points to a standalone HTML document with its own styles and media.
export const articles = recent.map((article) => ({
  ...article,
  href: `./writing/${article.slug}/index.html`,
}));

export const archive = migrated.map((post) => ({
  ...post,
  href: `./writing/${post.slug}/index.html`,
  image: `./writing/${post.slug}/${post.cover ?? "cover.svg"}`,
}));

export const matLeave = archive.filter((post) => post.slug.startsWith("mat-leave-"));
