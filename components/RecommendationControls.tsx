"use client";

import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Recommendations.module.css";

export function RecommendationCarousel({ slides }: { slides: ReactNode[] }) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) => setIndex(current => (current + step + slides.length) % slides.length);

  return (
    <div className={styles.carousel} role="group" aria-roledescription="carousel"
      aria-label="More recommendations"
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={styles.slides} aria-live="polite" aria-atomic="true"
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!start.current) return;
          const dx = changedTouches[0].clientX - start.current.x;
          const dy = changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
        }}>
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i !== index} inert={i !== index}>
            {slide}
          </div>
        ))}
      </div>
      <div className={styles.controls}>
        <span>{index + 1} / {slides.length}</span>
        <button aria-label="Previous recommendation" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
        <button aria-label="Next recommendation" onClick={() => move(1)}><ArrowRight size={20} /></button>
      </div>
    </div>
  );
}

export function RecommendationDetails({ children, count }: { children: ReactNode; count: number }) {
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function reveal() {
      if (location.hash === "#recommendations" && details.current) details.current.open = true;
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return (
    <details ref={details} id="recommendations" className={`${styles.details} screenOnly`}>
      <summary>Recommendations ({count}) <ChevronDown aria-hidden="true" /></summary>
      {children}
    </details>
  );
}
