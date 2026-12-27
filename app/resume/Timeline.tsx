"use client";

import { useState } from "react";
import { useUrlParam } from "@/lib/useUrlParam";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { earlierRoles, experience, skills, type Skill } from "./experience";

const focusAreas = ["All", ...skills] as const;

export function Timeline() {
  const [skillParam, setFocus] = useUrlParam("skill", "All");
  const focus: Skill | "All" = skills.find(skill => skill === skillParam) ?? "All";
  const [selected, setSelected] = useState(0);
  const [list, setList] = useState(true);
  const roles = experience.map(role => ({
    ...role,
    positions: role.positions.map(position => ({
      ...position,
      highlights: position.highlights.filter(([, ...tags]) => focus === "All" || tags.includes(focus)),
    })).filter(position => position.highlights.length),
  })).filter(role => role.positions.length);
  const earlier = earlierRoles.filter(([, , , tag]) => focus === "All" || tag === focus);

  return (
    <div className="career" id="experience">
      <div className="careerTitle">
        <h2>Experience</h2>
        <button onClick={() => setList(!list)}>{list ? "Explore by company" : "Show all roles"}</button>
      </div>
      <div className="skillFilters" role="group" aria-label="Filter experience by skill">
        {focusAreas.map(skill => (
          <button type="button" key={skill} aria-pressed={focus === skill} onClick={() => {
            setSelected(0);
            setFocus(skill);
          }}>{skill}</button>
        ))}
      </div>
      <div className={list ? "allRoles" : "roleExplorer"}>
        {!list && <div className="companies" role="group" aria-label="Choose a role">
          {roles.map(({company, period}, i) => (
            <button key={company} aria-pressed={i === selected} onClick={() => setSelected(i)}>
              <strong>{company}</strong><span>{period}</span><ArrowRight size={17}/>
            </button>
          ))}
        </div>}
        <div aria-live="polite">
          {(list ? roles : [roles[selected]]).map(role => (
            <article className="roleDetail" key={role.company + focus}>
              <div className="careerRail">
                <h3>{role.company}</h3>
                <p>{role.period}</p>
                <a className="careerImage" href={role.photo[3]}>
                  <figure>
                    <img loading="lazy" src={role.photo[0]} alt={role.photo[1]} />
                    <figcaption>{role.photo[2]} <ArrowUpRight size={14} aria-hidden="true" /></figcaption>
                  </figure>
                </a>
              </div>
              <div>
                {role.metrics && <dl className="careerStats">
                  {role.metrics.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>}
                {role.positions.map(({title, period, highlights}) => (
                  <div className="careerStep" key={title}>
                    <h4>{title}</h4>
                    {period && <small>{period}</small>}
                    <ul>{highlights.map(([text]) => <li key={text}>{text}</li>)}</ul>
                  </div>
                ))}
                {role.work && (
                  <div className="samples">
                    <small>{role.company === "Deepgram" ? "Related personal projects" : "Selected work"}</small>
                    {role.work.map(([name, href]) => (
                      <a key={name} href={href}>{name} <ArrowUpRight size={16}/></a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
      {list && earlier.length > 0 && (
        <section className="earlier">
          <h3>Earlier roles & community leadership</h3>
          {earlier.map(([company, title, dates]) => (
            <div key={title}><strong>{company}</strong><span>{title}</span><small>{dates}</small></div>
          ))}
        </section>
      )}
    </div>
  );
}
