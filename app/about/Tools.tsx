"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Download } from "lucide-react";
import { bio } from "@/lib/bio";

const photos = [
  ["github-universe.jpg", "GitHub Universe, 2022", "Rizèl presenting Hey, GitHub at GitHub Universe"],
  ["5ad9b86bf98359953240.jpeg", "Speaking at CascadiaJS", "Rizèl speaking at the lectern at CascadiaJS"],
  ["9a66f27eb83d4c8e832a.jpeg", "With Angie and Ebony", "Rizèl, Angie and Ebony taking a selfie"],
  ["513fd558971949cbaf70.jpeg", "On a panel about AI in production", "Rizèl with other panelists on a video call about writing production code with AI"],
];

export function FullBio() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="fullBio">
      <div id="bio-more" hidden={!expanded}>
        {bio.slice(1).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <button aria-expanded={expanded} aria-controls="bio-more" onClick={event => {
        const button = event.currentTarget;
        setExpanded(!expanded);
        if (expanded) requestAnimationFrame(() => button.scrollIntoView({block: "nearest"}));
      }}>
        {expanded ? "Collapse bio" : "Read full bio"}
        <ChevronDown size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

export function Photos() {
  const [index, setIndex] = useState(0);
  const [file, caption, alt] = photos[index];
  const change = (step: number) => setIndex((index + step + photos.length) % photos.length);
  return (
    <figure className="photoBook">
      <div className="snapshot">
        <img key={file} src={index === 0 ? "../github-universe.jpg" : `../writing/_assets/${file}`} alt={alt} />
        <figcaption aria-live="polite">{caption}</figcaption>
      </div>
      <div className="photoControls">
        <button onClick={() => change(-1)} aria-label="Previous photo"><ArrowLeft size={17}/></button>
        <span>{index + 1} of {photos.length}</span>
        <button onClick={() => change(1)} aria-label="Next photo"><ArrowRight size={17}/></button>
      </div>
    </figure>
  );
}

export function BioDownload() {
  return (["Short bio", "Full bio"] as const).map((label, i) => (
    <a key={label} href={"data:text/plain;charset=utf-8," + encodeURIComponent(i ? bio.join("\n\n") : bio[0])}
       download={`Rizel-Scarlett-${i ? "full" : "short"}-bio.txt`}>
      {label}<small>TXT</small><Download size={17}/>
    </a>
  ));
}
