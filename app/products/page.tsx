import { Footer } from "@/components/Footer";
import { Heard } from "@/components/Heard";
import { Skill } from "@/components/Skill";
import { SiteHeader } from "@/components/SiteHeader";
import { pageAlternates, SITE_URL } from "@/lib/llms";

const title = "Products by Rizèl Scarlett";
const description = "Try Heard, my open-source web app and Chrome extension for live captions, searchable transcripts and real-time dubbing, and install the Voice Agent Best Practices skill I created for coding agents.";
const url = SITE_URL + "products/";
export const metadata = {
  title, description,
  alternates: pageAlternates(url),
  openGraph: { title, description, url, images: [SITE_URL + "heard/demo.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: [SITE_URL + "heard/demo.jpg"] },
};

export default function Products() {
  return (
    <>
      <a className="skip" href="#products">Skip to products</a>
      <SiteHeader page="products" />
      <main className="wrap productCatalog" id="products">
        <h1>Products</h1>
        <Heard full />
        <Skill full />
      </main>
      <Footer />
    </>
  );
}
