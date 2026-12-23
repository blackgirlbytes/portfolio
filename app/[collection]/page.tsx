import { Rss } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Keynote } from "@/components/Keynote";
import { SiteHeader } from "@/components/SiteHeader";
import { collections, type Collection } from "@/lib/collections";
import { workTabs } from "@/lib/content";
import { pageAlternates, SITE_URL } from "@/lib/llms";
import recordings from "@/lib/recordings.json";
import { Library } from "./Library";

const sections = workTabs.map(tab => ({
  ...tab, collection: (tab.id === "devrel" ? "essays" : tab.id) as Collection,
}));

type Props = { params: Promise<{collection: Collection}> };
export const dynamicParams = false;
export function generateStaticParams() {
  return sections.map(({collection}) => ({collection}));
}

export async function generateMetadata({params}: Props) {
  const {collection} = await params;
  const [label,description,image] = collections[collection];
  const title = label + " | Rizèl Scarlett";
  const url = SITE_URL + collection + "/";
  const images = [SITE_URL + image];
  return {title, description, alternates: pageAlternates(url), openGraph: {title, description, url, images},
    twitter: {card: "summary_large_image", title, description, images}};
}

const media: Record<string, {image?:string; audio?:string}> = recordings;

export default async function Page({params}: Props) {
  const {collection} = await params;
  const [label] = collections[collection];
  const section = sections.find(item => item.collection === collection)!;
  const entries = section.groups.flatMap(group => group.items.map(item => ({
    ...item, ...media[item.href], source: group.label,
  })));
  return <>
    <a className="skip" href="#library">Skip to {label}</a>
    <SiteHeader page={collection}/>
    <main className={"wrap library " + collection} id="library">
      {collection === "writing" || collection === "essays" ? (
        <div className="archiveHeading">
          <h1>{label}</h1>
          <a href="../feed.xml" title="RSS feed for all technical articles and essays">
            <Rss size={18} aria-hidden="true" /> Subscribe via RSS
          </a>
        </div>
      ) : <h1>{label}</h1>}
      {collection === "speaking" && <Keynote home="../"/>}
      {collection === "writing" && <p>Tutorials and experiments with voice AI, developer tools, and open source. Looking for my personal writing? <a href="../essays/">Read my essays →</a></p>}
      <Library label={label} entries={entries}/>
    </main>
    <Footer/>
  </>;
}
