# Rizèl Scarlett’s portfolio

Run `npm ci` and `npm run dev`, then visit http://localhost:3000. Use `npm run typecheck` for TypeScript and `PAGES_BASE_PATH=/portfolio npm run build` to reproduce the GitHub Pages export. The existing deployment workflow publishes `out/` when main is pushed.

## Add a themed article

1. Put the standalone page at `public/writing/<slug>/index.html`. Keep its styles, scripts, and images in that folder. Use relative links for assets and `../../#latest` for the return link so the page works under the GitHub Pages subpath.
2. Include a landscape cover (roughly 2.35:1). Set the document title, description, and social preview metadata in the HTML.
3. Add the article at the beginning of `lib/recent-articles.json`. Set `"essay": true` to list it under Essays, which also keeps it out of DEV cross-posting and narration. The two newest entries are featured. The archive, sitemap, and machine-readable indexes use the same list.

Edit `lib/content.ts` for external writing, speaking, open source work, podcasts, streams, and essays.

## Migrated posts

See [the migration tracker](ARTICLE_MIGRATION.md) for source links and republication checks. The Writing and Essays lists resolve original URLs through `lib/migrated.json`. Each imported article has its own static HTML, SVG or WebP thumbnail and PNG social card. Shared CSS, fonts, licenses and media are in `public/writing/_assets/`. Keep the attribution and the original URL when editing layouts.

### Article link previews

For each standalone post in `public/writing/<slug>/index.html`, include a title and a meta description. Add a 1200 × 630 `social.png` beside the HTML for custom artwork, or use the existing `cover` image. PNG, JPEG and WebP sources work. An optional `og:image:alt` describes the artwork.

`npm run build` adds Open Graph and X card tags to the exported HTML in `out/writing/`. Inspect the static export for the final tags. Share the published portfolio article URL to use its preview.
