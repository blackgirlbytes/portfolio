const $ = selector => document.querySelector(selector);
const preview = location.origin === "http://127.0.0.1:4318";
const statusLine = $("#status");
let comments = [], likes = 0, filter = "all";
async function request(action, item = {}) {
  const response = await fetch("/api/admin/",{
    method:"POST",headers:{"X-Portfolio":"moderate","Content-Type":"application/json"},
    body:JSON.stringify({action,slug:item.slug,id:item.id})
  });
  if (response.status === 401) {
    $("#login").hidden = false;
    $("#panel").hidden = $("#logout").hidden = true;
    $("#account").textContent = "";
    throw Error(location.search.includes("denied") ? "Sign-in failed. Use the owner’s GitHub account." : "Sign in to manage website comments.");
  }
  if (!response.ok) throw Error("Couldn’t access comments. Check the dashboard configuration or reload.");
  return response.json();
}
function add(parent,tag,text,style="") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = style;
  parent.append(node);
  return node;
}
function render() {
  const held = comments.filter(c => !c.approved).length;
  $("#totals").textContent = comments.length + " comments · " + held + " awaiting review · " + likes + " website likes";
  const rows = $("#rows");
  rows.replaceChildren();
  for (const c of comments) {
    if (filter !== "all" && c.approved !== (filter === "live")) continue;
    const row = add(rows,"article","");
    const meta = add(row,"div","","meta");
    add(meta,"strong",c.name);
    add(meta,"time",new Date(c.date).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}));
    add(meta,"span",c.approved ? "Published" : c.reason || "Needs review",c.approved ? "badge" : "badge held");
    const link = add(row,"a",c.slug.replaceAll("-"," "));
    link.href = "../writing/" + encodeURIComponent(c.slug) + "/index.html#discussion";
    add(row,"p",c.message);
    const actions = add(row,"footer","");
    function control(action,label,style) {
      add(actions,"button",label,style).onclick = async () => {
        if (action === "remove" && !confirm("Permanently delete this comment?")) return;
        statusLine.textContent = "";
        document.querySelectorAll("button").forEach(b => b.disabled = true);
        try {
          await request(action,c);
          if (action === "remove") comments = comments.filter(other => other.id !== c.id);
          else {
            c.approved = action === "approve";
            c.reason = c.approved ? "" : "Hidden by you";
          }
          render();
          statusLine.textContent = action === "remove" ? "Comment deleted." : c.approved ? "Comment published." : "Comment hidden.";
        } catch (e) { statusLine.textContent = e.message; }
        finally { document.querySelectorAll("button").forEach(b => b.disabled = false); }
      };
    }
    if (c.approved) control("hide","Hide");
    else control("approve","Publish","primary");
    control("remove","Delete","remove");
  }
  if (!rows.childElementCount) add(rows,"p",filter === "review" ? "You’re all caught up." : "No comments here yet.");
}
for (const button of document.querySelectorAll("[data-filter]")) {
  button.onclick = () => {
    filter = button.dataset.filter;
    for (const b of document.querySelectorAll("[data-filter]")) b.setAttribute("aria-pressed",String(button === b));
    render();
  };
}
$("#logout").onclick = async () => {
  try { await request("logout"); location.replace("./"); }
  catch (e) { statusLine.textContent = e.message; }
};
async function load() {
  if (!preview && location.origin !== "https://www.blackgirlbytes.com") {
    location.replace("https://www.blackgirlbytes.com/admin/");
    return;
  }
  try {
    ({comments,likes} = await request("list"));
    $("#account").textContent = preview ? "Local preview · temporary data" : "@blackgirlbytes";
    $("#logout").hidden = preview;
    $("#panel").hidden = false;
    statusLine.textContent = "";
    render();
  } catch (e) { statusLine.textContent = e.message; }
}
load();
