import { Recommendations } from "@/components/Recommendations";
import { Heard } from "@/components/Heard";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Keynote } from "@/components/Keynote";
import { LegacyLinks } from "@/components/LegacyLinks";
import { contact, writing } from "@/lib/content";
import { collections, directory } from "@/lib/collections";

export default function Home() {
  const latest = writing.flatMap(group => group.items).slice(0, 3);
  return (
    <>
      <LegacyLinks />
      <a className="skip" href="#main">Skip to content</a>
      <Hero />
      <main className="wrap">
        <section id="main">
          <div className="sectionTitle">
            <h2>Products</h2>
            <a href="./products/">Explore products <ArrowRight size={18} /></a>
          </div>
          <Heard />
        </section>
        <section id="recent">
          <div className="sectionTitle">
            <h2>Latest technical articles</h2>
            <a href="./writing/">View all technical articles <ArrowRight size={18} /></a>
          </div>
          <div className="featured">
            {latest.map(article => (
              <a href={article.href} key={article.href}>
                <div className="cover"><img src={article.image} alt="" /></div>
                <h3>{article.title}<ArrowUpRight size={20} /></h3>
              </a>
            ))}
          </div>
        </section>
        <section id="stage">
          <div className="sectionTitle">
            <h2>On stage</h2>
            <a href="./speaking/">All talks and videos <ArrowRight size={18}/></a>
          </div>
          <Keynote />
        </section>
        <Recommendations />
        <section id="explore">
          <div className="sectionTitle"><h2>Explore my work</h2></div>
          <div className="directory">
            {directory.map(path => {
              const [label,,image] = collections[path];
              return <a key={path} href={"./" + path + "/"}>
                <img src={"./" + image} alt=""/>
                {label}<ArrowRight size={20}/>
              </a>;
            })}
            <a href="./about/#resume">
              <img src="./resume/gcode-classroom.png" alt=""/>
              Résumé<ArrowRight size={20}/>
            </a>
          </div>
        </section>
        <section id="connect">
          <h2><a href={contact.linkedin}>Get in touch <ArrowUpRight/></a></h2>
        </section>
      </main>
      <Footer />
    </>
  );
}
