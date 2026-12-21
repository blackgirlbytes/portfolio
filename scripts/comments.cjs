const {list} = require("@vercel/blob");
const {update} = require("../lib/discussion.cjs");
async function main() {
  const [action = "pending", slug, id] = process.argv.slice(2);
  if (["approve","remove"].includes(action) && slug && id) {
    await update(slug, data => {
      const comment = data.comments.find(c => c.id === id);
      if (!comment) throw Error("Unknown comment");
      if (action === "approve") comment.approved = true;
      else data.comments.splice(data.comments.indexOf(comment), 1);
      return true;
    });
    return;
  }
  if (!["pending","all"].includes(action)) throw Error("Use pending, all, approve <slug> <id> or remove <slug> <id>");
  let cursor;
  do {
    const page = await list({prefix:"discussion/",cursor});
    for (const {pathname} of page.blobs) {
      const slug = pathname.slice("discussion/".length,-5);
      const {comments} = await update(slug, () => false);
      for (const comment of comments) {
        if (action === "all" || !comment.approved) console.log(JSON.stringify({slug,...comment}));
      }
    }
    cursor = page.cursor;
  } while (cursor);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
