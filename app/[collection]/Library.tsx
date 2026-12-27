"use client";

import { intro, excerpts } from "@/lib/matLeave";
import { useEffect, useState } from "react";
import { useUrlParam } from "@/lib/useUrlParam";
import { ArrowUpRight, ArrowRight, GitPullRequest, Search, Headphones, Play } from "lucide-react";
import type { ContentItem } from "@/lib/content";

const PAGE_SIZE = 24;

type Entry = ContentItem & {source: string; audio?: string};

export function Library({entries,label}: {entries: Entry[]; label: string}) {
  const [query,setQuery] = useUrlParam("q");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const essays = label === "Essays";
  const [motherhood, setMotherhood] = useState(false);
  useEffect(() => {
    if (!essays) return;
    function syncFilter() {
      setMotherhood(location.hash === "#motherhood");
    }
    syncFilter();
    window.addEventListener("hashchange", syncFilter);
    return () => window.removeEventListener("hashchange", syncFilter);
  }, [essays]);
  const filtered = motherhood ? entries.filter(item => item.href.includes("/mat-leave-")) : entries;
  const matches = filtered.filter(item => [item.title,item.source,item.year,item.meta,item.description,
    item.href.includes("/mat-leave-") ? "motherhood" : ""]
    .join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const placeholder = "Search " + label.toLowerCase();
  return <>
    {essays && <div className="essayTopics">
      <a href="./" aria-current={!motherhood ? "true" : undefined}>All essays</a>
      <a href="#motherhood" aria-current={motherhood ? "true" : undefined}>Motherhood</a>
    </div>}
    {motherhood && <div className="essayIntro">
      <p>{intro}</p>
      <a href="https://www.linkedin.com/newsletters/the-mat-leave-changelog-7282170157680971776/">The MAT Leave Changelog on LinkedIn</a>
    </div>}
    <div className="findWork">
      <label>
        <Search size={18}/>
        <input type="search" placeholder={placeholder} aria-label={placeholder} value={query} onChange={event => setQuery(event.target.value)}/>
      </label>
      <span role="status">{query.trim() && `${matches.length} ${matches.length === 1 ? "result" : "results"}`}</span>
    </div>
    {!matches.length && <p>No matches. <button onClick={() => setQuery("")}>Clear search</button></p>}
    <ul className="works">
      {matches.map((item, i) => {
        const excerpt = excerpts[item.href.split("/")[2]];
        const internal = item.href.startsWith("./");
        const Icon = label === "Open source" ? GitPullRequest : label === "Podcasts" ? Headphones : Play;
        return <li key={item.href} hidden={i >= limit}>
          <a href={internal ? "." + item.href : item.href}>
            <div className="workImage">
              {item.image ? <img src={"../" + item.image} alt="" loading="lazy"/> : <Icon size={28}/>}
            </div>
            <div className="workText">
              <small>{[item.source,item.meta,item.year].filter(Boolean).map(detail => <span key={detail}>{detail}</span>)}</small>
              <h2>{item.title}</h2>
              {item.description && <p>{item.description}</p>}
            </div>
            {internal ? <ArrowRight size={18}/> : <ArrowUpRight size={18}/>}
          </a>
          {motherhood && excerpt && <div className="essayExcerpt">
            <blockquote>{excerpt}</blockquote>
            <a href={"." + item.href + "#motherhood"}>Read the motherhood section</a>
          </div>}
          {item.audio && <audio controls preload="none" aria-label={item.title} src={item.audio}/>}
        </li>;
      })}
    </ul>
    {matches.length > limit && <button className="showMore" onClick={() => setLimit(limit + PAGE_SIZE)}>Show more {label.toLowerCase()}</button>}
  </>;
}
