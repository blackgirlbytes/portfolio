"use client";

import { useEffect, useRef } from "react";
import { Play } from "lucide-react";

export function HeardMedia({ full }: { full: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (full || !video || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {});
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [full]);

  if (!full) return (
    <a className="heardPreview" href="./products/" aria-label="Watch the full Heard demo">
      <video ref={ref} muted playsInline preload="none" poster="./heard/demo.jpg" src="./heard/preview.mp4" />
    </a>
  );

  function playAt(seconds: number) {
    const video = ref.current;
    if (!video) return;
    video.currentTime = seconds;
    video.play().catch(() => video.focus());
  }

  return (
    <div className="heardDemo">
      <video ref={ref} aria-label="Heard demo showing live captions and translated audio in a browser tab" controls playsInline preload="metadata" poster="../heard/demo.jpg" src="../heard/demo.mp4" />
      <div>
        <button onClick={() => playAt(7)}><Play size={14}/>Live captions</button>
        <button onClick={() => playAt(13)}><Play size={14}/>Live dubbing</button>
      </div>
    </div>
  );
}
