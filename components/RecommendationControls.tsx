"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import styles from "./Recommendations.module.css";

export function RecommendationCarousel({ slides, label = "More recommendations" }: { slides: ReactNode[]; label?: string }) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) => setIndex(current => (current + step + slides.length) % slides.length);

  return (
    <div className={styles.carousel} role="group" aria-roledescription="carousel"
      aria-label={label}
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
        <span>{index + 1} of {slides.length}</span>
        <button aria-label="Previous recommendation" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
        <button aria-label="Next recommendation" onClick={() => move(1)}><ArrowRight size={20} /></button>
      </div>
    </div>
  );
}
