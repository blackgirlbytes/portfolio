import { SITE_URL } from "@/lib/llms";
import { earlierRoles, experience } from "../resume/experience";

export function Qualifications() {
  return (
    <>
      <div className="printExperience">
        <h2>Experience</h2>
        {experience.map((role) => (
          <section key={role.company} className={role.company === "GitHub" ? "pageTwo" : undefined}>
            <h3><span>{role.period}</span>{role.company}</h3>
            {role.metrics && <p>{role.metrics.map(([value, label]) => value + " " + label).join(" · ")}</p>}
            {role.positions.map(position => <div key={position.title}>
            <h4>{position.title}{position.period && " · " + position.period}</h4>
            <ul>{position.highlights.map(([text]) => <li key={text}>{text}</li>)}</ul>
            </div>)}
            {role.work && <p className="printWork">
              {role.work.slice(0, 2).map(([label, href]) =>
                <a key={label} href={new URL(href, SITE_URL + "about/").href}>{label}</a>
              )}
            </p>}
          </section>
        ))}
        <h2>Earlier roles & community leadership</h2>
        {earlierRoles.map(([company, title, period]) => <p key={title}><b>{company}</b> · {title} · {period}</p>)}
      </div>
      <section className="cvEnd">
        <div>
          <h2>Technical skills</h2>
          <p>JavaScript, TypeScript, React, Node.js, SQL, MongoDB, AWS, Git, CI/CD</p>
          <p>Voice AI, MCP, Claude Code, Codex, goose, agent workflows</p>
        </div>
        <div>
        <h2>Education & recognition</h2>
        <p>BS in Computer Science · Boston University, Metropolitan College</p>
        <p>Associate’s degree in Computer and Information Systems · Bunker Hill Community College</p>
        <p>Level Up From Software Engineer to AI Engineer · Maven, 2025</p>
        <p>BostonInno’s 25 Under 25</p>
        </div>
      </section>
    </>
  );
}
