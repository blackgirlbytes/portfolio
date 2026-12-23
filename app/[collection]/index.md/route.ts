import { collections, type Collection } from "@/lib/collections";
import { markdownPage, SITE_URL, workList } from "@/lib/llms";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(collections).map(collection => ({ collection }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  const [label, description] = collections[collection as Collection];
  const feed = collection === "writing" || collection === "essays";
  return markdownPage(collection + "/", label + " — Rizèl Scarlett", description,
    feed ? `[Subscribe via RSS](${SITE_URL}feed.xml)` : "",
    workList(collection),
  );
}
