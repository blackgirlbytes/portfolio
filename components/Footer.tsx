import { contact } from "@/lib/content";
export function Footer() {
  return (
    <footer className="wrap">
      <strong>Rizèl Scarlett</strong>
      <span data-visitors hidden />
      <a href={contact.siteHref}>blackgirlbytes.dev ↗</a>
      <a href={contact.linkedin}>LinkedIn ↗</a>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
