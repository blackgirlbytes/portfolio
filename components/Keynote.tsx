"use client";

import { useState } from "react";
import { Play, ArrowUpRight } from "lucide-react";

export function Keynote({ home = "./" }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="keynote">
      {playing ? <iframe title="Rizèl presenting Hey, GitHub" src="https://www.youtube-nocookie.com/embed/rJdlmpJ51ik?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> :
        <button onClick={() => setPlaying(true)} aria-label="Play the GitHub Universe keynote">
          <img src={home + "github-universe.jpg"} alt="Rizèl presenting at GitHub Universe" />
          <Play fill="currentColor" />
        </button>}
      <div>
        <p>GitHub Universe · 2022</p>
        <h2>Introducing Hey, GitHub</h2>
        <a href="https://youtu.be/rJdlmpJ51ik">Watch on YouTube <ArrowUpRight size={17}/></a>
      </div>
    </div>
  );
}
