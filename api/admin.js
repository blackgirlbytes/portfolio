const {randomBytes, createHash} = require("node:crypto");
const {moderate} = require("../lib/discussion.cjs");

const origin = "https://www.blackgirlbytes.com";
const callback = origin + "/api/admin/";
const owner = 22990146; // blackgirlbytes, stable GitHub user ID
const random = () => randomBytes(32).toString("base64url");

module.exports = async function admin(req,res) {
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("Referrer-Policy","no-referrer");
  const redirect = url => res.writeHead(303,{Location:url}).end();
  if (req.headers.host !== new URL(origin).host) return res.status(403).end();
  const {ADMIN_SESSION_SECRET:password, ADMIN_GITHUB_ID:client_id, ADMIN_GITHUB_SECRET:client_secret} = process.env;
  if (!password || password.length < 32 || !client_id || !client_secret) return res.status(503).end();
  try {
    const {getIronSession} = await import("iron-session");
    const session = await getIronSession(req,res,{
      password, cookieName:"__Host-portfolio", ttl:30*86400,
      cookieOptions:{secure:true, httpOnly:true, sameSite:"lax", path:"/"}
    });
    if (req.method === "GET") {
      const url = new URL(req.url,origin);
      if (url.searchParams.has("login")) {
        session.state = random();
        session.verifier = random();
        session.expires = Date.now() + 600000;
        await session.save();
        const params = new URLSearchParams({client_id, redirect_uri:callback, state:session.state,
          code_challenge_method:"S256", code_challenge:createHash("sha256").update(session.verifier).digest("base64url")});
        return redirect("https://github.com/login/oauth/authorize?" + params);
      }
      const code = url.searchParams.get("code");
      if (!code || !session.state || session.state !== url.searchParams.get("state") || !(session.expires > Date.now()))
        return redirect("/admin/?denied");
      const response = await fetch("https://github.com/login/oauth/access_token",{
        method:"POST",headers:{Accept:"application/json"},signal:AbortSignal.timeout(8000),
        body:new URLSearchParams({client_id,client_secret,code,redirect_uri:callback,code_verifier:session.verifier})
      });
      const {access_token} = await response.json();
      if (!response.ok || !access_token) return redirect("/admin/?denied");
      const user = await fetch("https://api.github.com/user",{
        headers:{Authorization:"Bearer " + access_token,"User-Agent":"portfolio-moderation"},signal:AbortSignal.timeout(8000)
      });
      if (!user.ok || (await user.json()).id !== owner) return redirect("/admin/?denied");
      delete session.state;
      delete session.verifier;
      delete session.expires;
      session.owner = owner;
      await session.save();
      return redirect("/admin/");
    }
    if (req.method !== "POST" || req.headers.origin !== origin || req.headers["x-portfolio"] !== "moderate")
      return res.status(403).end();
    if (session.owner !== owner) return res.status(401).end();
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (body?.action === "logout") {
      session.destroy();
      return res.status(200).json({ok:true});
    }
    return res.status(200).json(await moderate(body || {}));
  } catch (error) {
    return res.status([400,404].includes(error.status) ? error.status : 503).end();
  }
};
