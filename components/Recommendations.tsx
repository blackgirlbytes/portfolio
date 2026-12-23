import { ArrowRight, ArrowUpRight } from "lucide-react";
import { contact } from "@/lib/content";
import { recommendations } from "@/lib/recommendations";
import { RecommendationCarousel, RecommendationDetails } from "./RecommendationControls";
import styles from "./Recommendations.module.css";

export function Recommendations({ expanded = false }) {
  const cards = recommendations.map(item => (
    <figure key={item.name}>
      <blockquote cite={item.post}>
        {expanded ? (item.paragraphs ?? [item.excerpt]).map(text => <p key={text}>{text}</p>) : <>“{item.excerpt}”</>}
      </blockquote>
      <figcaption>
        <img src={`${expanded ? ".." : "."}/recommendations/${item.photo}`} width="48" height="48" alt="" />
        <div>
          <strong>{item.name}</strong>
          {item.post ? (
            <a href={item.post} aria-label={`Read ${item.name}’s post on X`}>
              {item.role} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : item.role}
        </div>
      </figcaption>
      {item === recommendations[0] && !expanded && (
        <a href="./about/#recommendations">Read full recommendation <ArrowRight size={17} /></a>
      )}
    </figure>
  ));

  if (expanded) return (
    <RecommendationDetails count={cards.length}>
      <div className={styles.full}>{cards}</div>
      <a href={contact.linkedin + "details/recommendations/"}>LinkedIn recommendations <ArrowUpRight size={18} /></a>
    </RecommendationDetails>
  );

  return (
    <section id="recommendations" aria-labelledby="recommendations-title">
      <div className="sectionTitle"><h2 id="recommendations-title">What people say about me</h2></div>
      <div className={styles.preview}>
        {cards[0]}
        <RecommendationCarousel slides={cards.slice(1)} />
      </div>
    </section>
  );
}
