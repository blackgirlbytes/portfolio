import { SITE_URL } from "@/lib/llms";

export const metadata = {
  alternates: { canonical: SITE_URL + "essays/" },
  robots: { index: false },
};

export default function LegacyMotherhood() {
  return <main className="wrap">
    <meta httpEquiv="refresh" content="0; url=../essays/#motherhood" />
    <a href="../essays/#motherhood">Read the motherhood essays</a>
  </main>;
}
