import { bio } from "@/lib/bio";
import { contact } from "@/lib/content";
import { endorsements, markdownPage, SITE_URL } from "@/lib/llms";
import { earlierRoles, experience, qualifications } from "../../resume/experience";
import { features } from "../features";

export const dynamic = "force-static";

const absolute = (href: string) => new URL(href, SITE_URL + "about/").href;

export function GET() {
  return markdownPage("about/", "Rizèl Scarlett — About & résumé",
    ...bio,
    "## Speaker kit",
    `[Invite me to speak](${contact.linkedin}) about voice AI, agentic engineering, MCP, and open source. [Headshot](${SITE_URL}rizel.png) · [Talks](${SITE_URL}speaking/index.md)`,
    "## Recommendations", endorsements().join("\n").trim(),
    "## Résumé", `[Download PDF](${SITE_URL}Rizel-Scarlett-Resume.pdf) · [Interactive résumé](${SITE_URL}about/#resume)`,
    "## Selected work",
    ...features.flatMap(item => [
      `### ${item.project} — ${item.title}`, item.body, `[${item.action}](${absolute(item.link)})`,
    ]),
    "## Experience",
    ...experience.flatMap(role => [
      `### ${role.company} · ${role.period}`,
      role.metrics?.map(([value, label]) => value + " " + label).join(" · ") ?? "",
      ...role.positions.flatMap(position => [
        "#### " + [position.title, position.period].filter(Boolean).join(" · "),
        position.highlights.map(([text]) => "- " + text).join("\n"),
      ]),
      role.work?.map(([label, href]) => `[${label}](${absolute(href)})`).join(" · ") ?? "",
    ]),
    "## Earlier roles & community leadership",
    earlierRoles.map(([company, title, period]) => `- ${company} · ${title} · ${period}`).join("\n"),
    ...qualifications.flatMap(({ title, items }) => [
      "## " + title, items.map(item => "- " + item).join("\n"),
    ]),
  );
}
