<!-- entire-agent:begin -->
Read .entire/agent-guide.md for this repository's workflow, source inspection, and verification guidance.
@.entire/agent-guide.md
<!-- entire-agent:end -->

## Keep machine-readable content in sync

A website change is complete only when every affected machine-readable version is up to date. Handle this in the same task without waiting for a separate request.

- When adding, editing, moving, or removing public content, check `llms.txt`, `llms-full.txt`, page and article `index.md` files, `sitemap.xml`, structured data, and discovery links. For blog posts, also check the RSS feed (`feed.xml`).
- Use shared content sources and update generators where needed so future changes flow through automatically. Never rely on manual edits to generated files in `out/`.
- Run `npm run build` to generate the exports and check Markdown coverage. Inspect the affected outputs in `out/` for the actual change, correct URLs, and stale entries. Fix discrepancies before reporting completion. If verification is blocked, say what remains unchecked.
