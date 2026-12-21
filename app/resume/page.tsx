import { SITE_URL } from "@/lib/llms";

export const metadata = {
  title: "Rizèl Scarlett — Résumé",
  alternates: { canonical: SITE_URL + "about/" },
  robots: { index: false },
};

export default function ResumePage() {
  return (
    <main className="wrap">
      <meta httpEquiv="refresh" content="0; url=../about/#resume" />
      <a href="../about/#resume">View Rizèl Scarlett’s interactive résumé →</a>
    </main>
  );
}
