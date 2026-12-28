import { skillInstall, skillRepo } from "@/lib/skill";
import { CopyButton } from "./CopyButton";
import "./builders.css";

export function Skill({ full = false }: { full?: boolean }) {
  const Heading = full ? "h2" : "h3";
  return (
    <article className={full ? "skillProduct" : undefined} id={full ? "voice-agent-skill" : undefined}>
      <div className="cover skillCommand">
        <code>npx skills add <span>{skillRepo.replace("https://github.com/", "")}</span></code>
        <CopyButton text={skillInstall} />
      </div>
      <div>
        <Heading>Voice Agent Best Practices skill</Heading>
        <p>I created this skill to help your coding agent design, review and debug voice agents. It packages the best practices from <a href="https://voiceaiandvoiceagents.com/">Kwindla Hultman Kramer’s voice AI primer</a>.</p>
        <div className="builderLinks">
          {full && <a href="../writing/voice-agent-best-practices/index.html">How I built and tested it</a>}
          <a href={skillRepo}>View on GitHub</a>
        </div>
      </div>
    </article>
  );
}
