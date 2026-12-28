import Script from "next/script";
import type { Metadata, Viewport } from "next";

import { contact } from "@/lib/content";
import { pageAlternates, profile, SITE_URL } from "@/lib/llms";
import "./globals.css";

const title = "Rizèl Scarlett — Developer Relations Leader & Voice AI";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: profile.tagline,
  keywords: [
    "Rizèl Scarlett",
    "blackgirlbytes",
    "Staff Developer Advocate",
    "Developer Relations",
    "DevRel",
    "developer advocate",
    "developer advocacy",
    "AI coding agents",
    "agentic engineering",
    "Model Context Protocol",
    "MCP",
    "goose",
    "GitHub Copilot",
    "Deepgram",
    "Voice AI",
    "Entire",
    "technical writing",
    "conference speaker",
  ],
  authors: [{ name: profile.name, url: contact.githubHref }],
  creator: profile.name,
  publisher: profile.name,
  alternates: pageAlternates(SITE_URL),
  openGraph: {
    title,
    description: profile.tagline,
    url: SITE_URL,
    siteName: "Rizèl Scarlett",
    type: "profile",
    username: "blackgirlbytes",
  },
  twitter: {
    card: "summary",
    title,
    description: profile.tagline,
    site: "@blackgirlbytes",
    creator: "@blackgirlbytes",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf9fd",
};

const personId = `${SITE_URL}#person`;
const websiteId = `${SITE_URL}#website`;
const profilePageId = `${SITE_URL}#profile-page`;

const sameAs = profile.profiles.map(([, href]) => href);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      jobTitle: "Staff Developer Advocate",
      description: profile.summary,
      disambiguatingDescription: profile.tagline,
      url: SITE_URL,
      worksFor: { "@type": "Organization", name: "Deepgram", url: "https://deepgram.com" },
      hasOccupation: {
        "@type": "Occupation",
        name: "Staff Developer Advocate",
        description:
          "Developer advocacy for voice AI at Deepgram.",
        skills: [
          "Developer Relations",
          "Developer advocacy",
          "Technical writing",
          "Conference speaking",
          "AI coding agents",
          "Model Context Protocol (MCP)",
        ],
      },
      alumniOf: [
        { "@type": "Organization", name: "Entire", description: "Head of Developer Relations" },
        {
          "@type": "Organization",
          name: "Block",
          description: "Developer advocate for goose, Block's open source AI agent, and TBD.",
        },
        {
          "@type": "Organization",
          name: "GitHub",
          description: "Developer advocate for GitHub Copilot, GitHub Actions, and open source.",
        },
      ],
      knowsAbout: [
        ...profile.topics,
        "BlackRel, a community for Black Developer Relations professionals",
      ],
      sameAs,
      mainEntityOfPage: { "@id": profilePageId },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#blackrel`,
      name: "BlackRel",
      description: "A community for Black Developer Relations professionals, founded by Rizèl Scarlett.",
      founder: { "@id": personId },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}#voice-ai-club`,
      name: "Voice AI Club",
      description: "A Discord community for voice AI builders and the curious, founded by Rizèl Scarlett.",
      url: contact.discord,
      founder: { "@id": personId },
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SITE_URL,
      name: "Rizèl Scarlett — Developer Relations portfolio",
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": profilePageId,
      url: SITE_URL,
      name: title,
      description: profile.tagline,
      inLanguage: "en",
      mainEntity: { "@id": personId },
      isPartOf: { "@id": websiteId },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="alternate" type="text/plain" title="LLM-readable profile and work index" href={SITE_URL + "llms.txt"} />
        <link rel="alternate" type="application/rss+xml" title="Rizèl Scarlett | Articles and essays" href={SITE_URL + "feed.xml"} />
      </head>
      {/* Browser extensions such as ColorZilla add attributes to <body> before hydration. */}
      <body id="top" suppressHydrationWarning>
        {children}
        <Script src={`${process.env.PAGES_BASE_PATH ?? ""}/counts.js`} strategy="afterInteractive" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
