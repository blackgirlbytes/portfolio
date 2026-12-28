import { contact } from "@/lib/content";
import { Skill } from "./Skill";
import "./builders.css";

export function Builders() {
  return (
    <section id="builders">
      <div className="sectionTitle"><h2>For voice AI builders</h2></div>
      <div className="featured builders">
        <article>
          <a className="cover" href={contact.discord} tabIndex={-1} aria-hidden="true"><img src="./voice-ai-club/birds.svg" alt="" width="1200" height="600" loading="lazy" /></a>
          <h3>Voice AI Club</h3>
          <p>I founded this Discord community so voice AI builders have one place to talk shop and share what they’re making. Any stack and any company is welcome.</p>
          <div className="builderLinks"><a href={contact.discord}>Join my Discord</a></div>
        </article>
        <Skill />
      </div>
    </section>
  );
}
