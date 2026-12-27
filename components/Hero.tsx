import { SiteHeader } from "./SiteHeader";
import { bio } from "@/lib/bio";
import { ArrowUpRight, Rss } from "lucide-react";
import { contact } from "@/lib/content";
import { GithubIcon, ThreadsIcon, LinkedInIcon, BlueskyIcon } from "./icons";

export function Hero() {
  return (
    <>
      <SiteHeader />
      <section className="intro wrap">
        <div className="bio">
          <h1>
            Rizèl{" "}
            <span>
              Scarlett
              <svg viewBox="0 0 300 20" aria-hidden>
                <path
                  d="M3 16Q123 -3 296 10Q154 5 32 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="role">AI engineering and developer relations leader</p>
          <p>{bio[0]}</p>
          <div className="bioLinks">
            <a href="./about/">More about me</a>
            <a href="./about/#resume">Explore my résumé</a>
          </div>
          <div className="social">
            <a href={contact.githubHref} aria-label="GitHub">
              <GithubIcon className="size-6" />
            </a>
            <a href="https://x.com/blackgirlbytes" aria-label="X">
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M18.9 2H22l-7.5 8.6L23 22h-6.6l-5.2-6.9L5.1 22H2l7.7-8.8L1.5 2h6.8l4.7 6.3L18.9 2Zm-1.4 18h1.9L7.3 3.9h-2z" />
              </svg>
            </a>
            <a href={contact.threads} aria-label="Threads">
              <ThreadsIcon />
            </a>
            <a href={contact.linkedin} aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
            <a href={contact.bluesky} aria-label="Bluesky">
              <BlueskyIcon />
            </a>
            <a href="./feed.xml" aria-label="Subscribe via RSS" title="Subscribe via RSS">
              <Rss size={23} aria-hidden="true" />
            </a>
            <a
              className="newsletter"
              href="https://www.linkedin.com/newsletters/the-agent-whisperer-7456853816626483200/"
            >
              My newsletter <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <div className="portrait">
          <div className="photo">
            <img
              src="./rizel.png"
              alt="Rizèl Scarlett"
              width="432"
              height="432"
            />
          </div>
        </div>
      </section>
    </>
  );
}
