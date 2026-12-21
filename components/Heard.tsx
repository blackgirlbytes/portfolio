import { ArrowUpRight } from "lucide-react";
import { HeardMedia } from "./HeardMedia";
import "./heard.css";

export function Heard({ full = false }: { full?: boolean }) {
  const home = full ? "../" : "./";
  return (
    <article className="heard">
      <div className="heardPitch">
        <h2><img src={home + "heard/icon.svg"} alt="" width="50" height="50" />Heard</h2>
        <p>Get live captions and a searchable transcript, even when the stream you’re watching doesn’t have captions.</p>
        {full && <p>Paste a YouTube or Twitch link into the web app, or use the Chrome extension to caption your current tab and hear the video dubbed in another language.</p>}
        <div className="heardActions">
          <a href="https://live-captions-zeta.vercel.app/">Try the web app <ArrowUpRight size={16}/></a>
          <a href="https://chromewebstore.google.com/detail/bhjajpmmbgcnjpcdffhjnaidldoideia">Add to Chrome <ArrowUpRight size={16}/></a>
        </div>
        {full && <small>Use desktop Chrome or Edge with your own <a href="https://console.deepgram.com/">Deepgram API key</a>.</small>}
      </div>
      <HeardMedia full={full} />
      {full && <div className="heardMore">
        <a href="../writing/real-time-dubber/index.html">How I built a real-time dubber →</a>
        <a href="https://github.com/blackgirlbytes/live-captions">View source on GitHub ↗</a>
      </div>}
    </article>
  );
}
