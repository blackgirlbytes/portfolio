"use client";

import { ArrowUpRight, ChevronDown, Menu, X, GitPullRequest, Headphones, Radio, NotebookPen, FileText } from "lucide-react";
import { useEffect, useRef } from "react";
import { contact } from "@/lib/content";

const primary = [
  { label: "About", path: "about" },
  { label: "Products", path: "products" },
  { label: "Technical articles", path: "writing" },
  { label: "Speaking", path: "speaking" },
];
const more = [
  { label: "Open source", path: "open-source", icon: GitPullRequest },
  { label: "Podcasts", path: "podcasts", icon: Headphones },
  { label: "Livestreams", path: "streams", icon: Radio },
  { label: "Essays", path: "essays", icon: NotebookPen },
  { label: "Résumé", path: "about/#resume", icon: FileText },
];

export function SiteHeader({ page }: { page?: string }) {
  const home = page ? "../" : "./";
  const href = (path: string) => home + (path.includes("#") ? path : path + "/");
  const menu = useRef<HTMLDetailsElement>(null);
  const mobile = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function close(event: Event) {
      for (const { current } of [menu, mobile]) {
        if (current && !current.contains(event.target as Node)) current.open = false;
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  return (
    <header className="wrap topbar">
      <a className="brand" href={home}>
        <img alt="" width="32" src={home + "mark.svg"} />
        blackgirlbytes
      </a>
      <details className="mobileMenu" ref={mobile} onKeyDown={event => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary aria-label="Navigation menu">
          <Menu size={26} aria-hidden="true" />
          <X size={26} aria-hidden="true" />
        </summary>
        <nav aria-label="Main" onClick={event => {
          if ((event.target as Element).closest("a") && mobile.current) mobile.current.open = false;
        }}>
          {[...primary, ...more].map(({ label, path }) => (
            <a key={path} href={href(path)}
              aria-current={page === path ? "page" : undefined}>
              {label}
            </a>
          ))}
          <a className="contact" href={contact.linkedin}>Get in touch <ArrowUpRight size={18} /></a>
        </nav>
      </details>
      <nav aria-label="Main">
        {primary.map(({ label, path }) => <a key={label} href={href(path)} aria-current={page === path ? "page" : undefined}>{label}</a>)}
        <details ref={menu} onKeyDown={e => {
          if (e.key === "Escape" && menu.current) {
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus();
          }
        }}>
          <summary>More <ChevronDown size={15}/></summary>
          <div className="moreLinks">
            {more.map(({label,path,icon:Icon}) => <a key={path} href={href(path)} aria-current={page === path ? "page" : undefined} onClick={() => { if (menu.current) menu.current.open = false; }}><Icon size={18}/>{label}</a>)}
          </div>
        </details>
      </nav>
      <a className="contact" href={contact.linkedin}>
        Get in touch <ArrowUpRight size={17} />
      </a>
    </header>
  );
}
