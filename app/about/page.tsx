import { Recommendations } from "@/components/Recommendations";
import { ArrowDown, ArrowUpRight, Download, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { contact } from "@/lib/content";
import { pageAlternates, SITE_URL } from "@/lib/llms";
import { bio } from "@/lib/bio";
import { Timeline } from "../resume/Timeline";
import { Qualifications } from "./Qualifications";
import { Showcase } from "./Showcase";
import { Photos, BioDownload, FullBio } from "./Tools";
import "./about.css";
import "./print.css";

const title = "Rizèl Scarlett — About & résumé";
const url = SITE_URL + "about/";
export const metadata = {
  title,
  alternates: pageAlternates(url),
  openGraph: { title, url, type: "profile", images: [SITE_URL + "rizel.png"] },
};

export default function About() {
  return (
    <>
      <a className="skip" href="#resume">Skip to résumé</a>
      <SiteHeader page="about" />
      <main className="cv wrap">
        <div className="story">
          <div className="introText">
            <div className="role">About me</div>
            <h1>Rizèl Scarlett</h1>
            <p className="introLine">Staff Developer Advocate at <a href="https://deepgram.com">Deepgram</a></p>
            <p>{bio[0]}</p>
            <FullBio />
            <div className="storyLinks">
              <a className="primaryLink" href="#resume">Explore my résumé <ArrowDown size={17}/></a>
              <a href="../Rizel-Scarlett-Resume.pdf" download><Download size={16}/> Download résumé</a>
              <a href="#speaker">Speaker kit <ArrowDown size={16}/></a>
            </div>
          </div>
          <Photos />
        </div>
        <section id="speaker" tabIndex={-1} className="resources">
          <div>
            <div className="role">Speaker kit</div>
            <h2>Invite me to speak</h2>
            <p>Voice AI, agentic engineering, MCP and open source.</p>
            <div className="storyLinks">
              <a href={contact.linkedin} className="primaryLink"><MessageCircle size={17}/> Get in touch</a>
              <a href="../speaking/">Watch my talks <ArrowUpRight size={16}/></a>
              <a href="#top">Close speaker kit</a>
            </div>
          </div>
          <div className="downloads">
            <a href="../rizel.png" download="Rizel-Scarlett.png"><img src="../rizel.png" alt="" width="48" height="48"/> Headshot <small>PNG</small><Download size={17}/></a>
            <BioDownload />
          </div>
        </section>
        <Recommendations expanded />
        <section id="resume" aria-label="Interactive résumé">
          <div className="cvTitle">
            <div>
              <div className="role">Developer Relations Leader · Voice AI at Deepgram</div>
              <h2><span className="screenOnly">My résumé</span><span className="printOnly">Rizèl Scarlett</span></h2>
              <p className="printOnly"><a href={contact.githubHref}>@blackgirlbytes</a> · <a href={url}>{url.replace("https://", "")}</a></p>
            </div>
            <div className="storyLinks">
              <a href="#experience">Experience <ArrowDown size={16}/></a>
            </div>
          </div>
          <Showcase />
          <Timeline />
          <Qualifications />
        </section>
        <footer><span data-visitors hidden /><a href="../">← Portfolio</a><a href={contact.githubHref}>GitHub ↗</a><a href="#top">Back to top ↑</a></footer>
      </main>
    </>
  );
}
