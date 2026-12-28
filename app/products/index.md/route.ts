import { heard, markdownPage, SITE_URL, skill } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return markdownPage("products/", "Products by Rizèl Scarlett", "## Heard", heard,
    "Paste a YouTube or Twitch link into the web app, or use the extension to caption your current tab. Use desktop Chrome or Edge with your own [Deepgram API key](https://console.deepgram.com/).",
    `[Watch the demo](${SITE_URL}heard/demo.mp4) · [Live captions](${SITE_URL}heard/demo.mp4#t=7) · [Live dubbing](${SITE_URL}heard/demo.mp4#t=13)`,
    `[How I built a real-time dubber](${SITE_URL}writing/real-time-dubber/index.md)`,
    "## Voice Agent Best Practices skill", skill.intro, skill.install, skill.links,
  );
}
