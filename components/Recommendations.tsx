import { ArrowRight, ArrowUpRight } from "lucide-react";
import { recommendations } from "@/lib/recommendations";
import { RecommendationCarousel } from "./RecommendationControls";
import styles from "./Recommendations.module.css";

export function Recommendations({ resume = false }) {
  const cards = recommendations.map(item => {
    const hasHandle = item.role.startsWith("@");
    const postLink = item.post && (
      <a href={item.post} aria-label={`Read ${item.name}’s post on X`}>
        {hasHandle ? item.role : item.name} <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    );

    return (
      <figure key={item.name}>
        <blockquote cite={item.post}>
          {resume && item.paragraphs
            ? item.paragraphs.map(text => <p key={text}>{text}</p>)
            : <>“{item.excerpt}”</>}
        </blockquote>
        <figcaption>
          {item.photo ? (
            <img src={`${resume ? ".." : "."}/recommendations/${item.photo}`} width="48" height="48" alt="" />
          ) : (
            <span className={styles.initials} aria-hidden="true">
              {item.name.split(" ").map(part => part[0]).join("")}
            </span>
          )}
          <div>
            <strong>{postLink && !hasHandle ? postLink : item.name}</strong>
            {postLink && hasHandle ? postLink : item.role}
          </div>
        </figcaption>
        {item === recommendations[0] && !resume && (
          <a href="./about/#recommendations">Read full recommendation <ArrowRight size={17} /></a>
        )}
      </figure>
    );
  });

  if (resume) return (
    <section id="recommendations" className={`${styles.resume} screenOnly`} aria-labelledby="recommendations-title">
      <h3 id="recommendations-title">What people say about me</h3>
      <RecommendationCarousel slides={cards} label="Recommendations" />
    </section>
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
