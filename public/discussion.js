(() => {
  const {slug, threads} = document.currentScript.dataset;
  const host = document.createElement("section");
  host.id = "discussion";
  host.setAttribute("aria-label", "Discussion");
  const article = document.querySelector("article");
  if (article.closest(".pageset")) host.setAttribute("columns","");
  (document.getElementById("share-writing") || article).after(host);
  const root = host.attachShadow({mode:"open"});
  root.innerHTML = `
    <style>
      :host{display:block;position:relative;width:min(89%,720px);margin:64px auto;scroll-margin-top:40px;
        color:inherit;line-height:1.5;overflow-wrap:anywhere;text-align:left;font-size:16px}
      *{box-sizing:border-box}
      .top,.line,.send{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .top{border-top:2px solid;padding-top:25px}
      h2{font:inherit;font-family:var(--face,inherit);font-size:clamp(26px,4vw,36px);font-weight:700;letter-spacing:-.035em;margin:0}
      button,input,textarea{font:inherit;color:inherit;background:transparent}
      button,a{font-weight:650;cursor:pointer;color:inherit;text-underline-offset:3px}
      button{border:1px solid;border-radius:24px;padding:8px 17px}
      button:hover,button[aria-pressed=true]{background:color-mix(in srgb,currentColor 10%,transparent)}
      button:disabled{opacity:.65;cursor:wait}
      svg{vertical-align:-3px;margin-right:6px}
      [aria-pressed=true] svg{fill:currentColor}
      form{border:1px solid color-mix(in srgb,currentColor 36%,transparent);border-radius:16px;padding:18px;margin:24px 0;
        background:color-mix(in srgb,var(--thread,var(--bg,currentColor)) 7%,transparent)}
      textarea{width:100%;border:none;resize:vertical;min-height:88px}
      input{min-width:0;width:min(100%,260px);border:0;border-bottom:1px solid;padding:7px 0}
      ::placeholder{color:inherit;opacity:.75}
      :focus-visible{outline:2px solid;outline-offset:4px}
      .note,.line,small{font-size:14px}
      .note{margin:14px 0 0}
      .line{padding:12px 0;font-weight:600}
      .entry{border-top:1px solid color-mix(in srgb,currentColor 20%,transparent);padding:19px 0}
      p{margin:6px 0;white-space:pre-wrap}
      small{display:block;margin-top:4px}
      .sky{margin-top:22px}
      .sky .line{justify-content:flex-start}
      .reactions,.faces{display:flex;align-items:center}
      .reactions{gap:9px}
      .faces a{position:relative;width:34px;height:34px;border-radius:50%;justify-content:center;
        border:2px solid var(--paper,#fff);background:#e2eeff;color:#18365c;text-decoration:none}
      .faces a+a{margin-left:-8px}
      .faces a:is(:hover,:focus-visible){z-index:1;transform:translateY(-2px)}
      .faces img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}
      .sky svg{color:#1584ff}
      [role=status]:empty{display:none}
      [role=status]{margin-top:12px;font-weight:600}
      @media(min-width:1120px){:host([columns]){grid-column:2;width:100%;margin:0}}
      :host([game]) h2{font-family:Blitz,Lilita,system-ui;font-weight:400}
      :host([game]) .top{border:0;padding-top:0}
      :host([game]) .top:before{content:"";width:100%;height:10px;background:repeating-conic-gradient(currentColor 0 25%,transparent 0 50%) 0 0/10px 10px}
      :host([game]) button{border-radius:8px;box-shadow:0 2px currentColor}
      .sky .line a{display:flex;align-items:center}
      @media(max-width:520px){.send input{width:100%}.send button{margin-left:auto}}
    </style>
    <div class="top"><h2>Join the conversation</h2>
      <button id="like" disabled aria-pressed="false" aria-label="Like this article">
        <svg width="19" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M12 21 3 12C-3 5 6 -1 12 6 18 -1 27 5 21 12Z"/></svg><span>Like</span>
      </button>
    </div>
    <form>
      <textarea required maxlength="2000" aria-label="Comment" placeholder="What are your thoughts?"></textarea>
      <input name="website" hidden tabindex="-1" autocomplete="off">
      <div class="send"><input name="author" maxlength="60" aria-label="Display name (optional)" placeholder="Name (optional)">
      <button disabled>Post comment</button></div>
      <p class="note">No account needed. Most comments appear immediately. Suspected spam is held for review.</p>
    </form>
    <p role="status"></p>
    <div id="local"></div><div class="sky"></div>`;
  if (["voice-agents-in-persistent-sandboxes", "voice-latency","conversational-memory"].includes(slug)) host.setAttribute("game","");
  const $ = selector => root.querySelector(selector);
  const like = $("#like"), form = $("form"), status = $("[role=status]");
  const endpoint = (location.hostname === "blackgirlbytes.github.io" ? "https://www.blackgirlbytes.com" : "") + "/api/discussion/";
  const key = "discussion:" + slug;
  let token = crypto.randomUUID();
  try {
    token = localStorage.getItem(key) || token;
    localStorage.setItem(key, token);
  } catch { /* Session-only if storage is disabled. */ }

  function el(tag, text, parent, className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    parent.append(node);
    return node;
  }
  function link(parent, text, url) {
    const a = el("a", text, parent);
    a.href = url;
    a.rel = "noreferrer";
    a.target = "_blank";
    return a;
  }
  function entry(parent, name, date, message, url) {
    const row = el("div", "", parent, "entry");
    el("strong", name, row);
    const stamp = new Date(date).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    const meta = el("small", stamp + (url ? " · " : " · Guest"),row);
    if (url) link(meta,"View on Bluesky ↗",url);
    el("p",message,row);
  }

  async function request(action) {
    like.disabled = $("form button").disabled = true;
    status.textContent = "";
    const payload = {slug, token, action};
    if (action === "comment") Object.assign(payload, {
      message:$("textarea").value, name:form.elements.author.value, website:form.elements.website.value
    });
    try {
      const res = await fetch(endpoint,{method:"POST",body:JSON.stringify(payload),credentials:"omit",signal:AbortSignal.timeout(10000)});
      if (res.status === 429) {
        status.textContent = "Too many requests. Please try again later.";
        return;
      }
      if (!res.ok) throw Error();
      const data = await res.json();
      like.setAttribute("aria-pressed", String(data.liked));
      like.setAttribute("aria-label", "Like this article, " + data.likes + " website likes");
      $("#like span").textContent = (data.liked ? "Liked" : "Like") + " · " + data.likes;
      const local = $("#local");
      local.replaceChildren();
      if (data.comments.length) el("div","On this site · " + data.comments.length,local,"line");
      for (const c of data.comments.reverse()) entry(local,c.name,c.date,c.message);
      if (action === "comment") {
        form.reset();
        status.textContent = data.published ? "Your comment is live." : "Thanks! Your comment is waiting for review.";
      }
    } catch {
      status.textContent = "Website likes and comments are unavailable right now. Please try again later.";
    } finally {
      like.disabled = $("form button").disabled = false;
    }
  }
  like.onclick = () => request(like.getAttribute("aria-pressed") === "true" ? "unlike" : "like");
  form.onsubmit = event => {
    event.preventDefault();
    if (!$("textarea").value.trim()) status.textContent = "Please write a comment first.";
    else request("comment");
  };

  async function showFaces(uri, reactions) {
    const query = new URLSearchParams({uri, limit:20});
    const response = await fetch("https://public.api.bsky.app/xrpc/app.bsky.feed.getLikes?" + query,
      {referrerPolicy:"no-referrer",signal:AbortSignal.timeout(6500)});
    if (!response.ok) return;
    const {likes} = await response.json();
    const faces = document.createElement("span");
    faces.className = "faces";
    for (const {actor} of likes) {
      if (!actor?.handle || !actor.did || actor.labels?.length) continue;
      const name = actor.displayName || actor.handle;
      const profile = link(faces, Array.from(name)[0].toUpperCase(),
        "https://bsky.app/profile/" + encodeURIComponent(actor.did));
      profile.title = actor.displayName ? name + " (@" + actor.handle + ")" : "@" + actor.handle;
      profile.setAttribute("aria-label", profile.title + " liked this on Bluesky. Open profile");
      if (actor.avatar?.startsWith("https://cdn.bsky.app/")) {
        const image = new Image();
        image.alt = "";
        image.referrerPolicy = "no-referrer";
        image.onload = () => profile.replaceChildren(image);
        image.src = actor.avatar;
      }
      if (faces.childElementCount === 5) break;
    }
    if (faces.childElementCount) reactions.prepend(faces);
  }

  async function thread(id) {
    const did = "did:plc:67vv4a35nhirbemmhmaefe4r";
    const uri = "at://" + did + "/app.bsky.feed.post/" + id;
    const box = el("div","",$(".sky"));
    const line = el("div","",box,"line");
    link(line,"Reply on Bluesky ↗","https://bsky.app/profile/" + did + "/post/" + id);
    line.firstChild.insertAdjacentHTML("afterbegin", '<svg aria-hidden="true" width="20" height="18" viewBox="0 0 32 28" fill="currentColor"><path d="M16 12C12 5 0 -5 0 3L1 11Q2 16 10 16C-4 18 9 35 16 20C23 35 36 18 22 16Q30 16 31 11L32 3C32 -5 20 5 16 12Z"/></svg>');
    try {
      const query = new URLSearchParams({uri, depth:1, parentHeight:0});
      const res = await fetch("https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?" + query,
        {referrerPolicy:"no-referrer",signal:AbortSignal.timeout(6500)});
      if (res.status === 400 || res.status === 404) return box.remove();
      if (!res.ok) return;
      const {thread} = await res.json();
      if (!thread.post || thread.post.uri !== uri) return box.remove();
      const likes = thread.post.likeCount || 0;
      const reactions = el("span", likes + (likes === 1 ? " like" : " likes"),line,"reactions");
      if (likes) showFaces(uri, reactions).catch(() => {}); // Keep the count if profiles are unavailable.
      for (const {post} of thread.replies || []) {
        if (!post?.record.text || post.labels?.length || post.author.labels?.length || post.record.labels?.values?.length) continue;
        const url = "https://bsky.app/profile/" + encodeURIComponent(post.author.did) + "/post/" + encodeURIComponent(post.uri.split("/").pop());
        entry(box,"@" + post.author.handle,post.record.createdAt,post.record.text,url);
      }
    } catch { /* Keep the direct link when the public API is unavailable. */ }
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    observer.disconnect();
    request("read");
    if (threads) threads.split(",").forEach(thread);
  },{rootMargin:"600px"});
  observer.observe(host);
})();
