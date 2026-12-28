import { bio } from "@/lib/bio";
import { contact } from "@/lib/content";
import { endorsements, heard, markdownPage, pageDirectory, profile, SITE_URL, skill, voiceClub, workList } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return markdownPage("", profile.name,
    profile.tagline, bio[0],
    "## Products", heard,
    "## Latest technical articles", workList("writing", 3),
    "## For voice AI builders", skill.intro, skill.install, skill.links, voiceClub,
    "## On stage", "[Introducing Hey, GitHub](https://youtu.be/rJdlmpJ51ik) · GitHub Universe 2022",
    "## What people say about me", endorsements(true).join("\n").trim(),
    `[Read the full recommendations](${SITE_URL}about/index.md#recommendations)`,
    "## Explore my work", pageDirectory,
    `[Get in touch](${contact.linkedin}) · [RSS](${SITE_URL}feed.xml) · [Full portfolio](${SITE_URL}llms-full.txt)`,
  );
}
