"use client";

import { useState } from "react";
import { ArrowUpRight, ArrowRight, Play, RotateCcw, ClipboardList, Code2, BookOpen, ScanEye, MonitorPlay, GitMerge } from "lucide-react";

const glassTown = "../writing/welcome-to-glass-town-building-a-software-factory-with-a-paper-trail/";

const workers = [
  { name: "Planner", icon: ClipboardList, detail: "Turn the project brief into build steps and a checklist for deciding when the demo is ready." },
  { name: "Builder", icon: Code2, detail: "Write the code and run checks. Each commit creates an Entire checkpoint linking the change to its agent session." },
  { name: "Tutorial writer", icon: BookOpen, detail: "Write tutorial.md so another developer can reproduce the demo and understand how it works." },
  { name: "Reviewer", icon: ScanEye, detail: "A second model checks the code, test results and tutorial. If something needs fixing, I decide whether to retry." },
  { name: "Previewer", icon: MonitorPlay, detail: "A script starts the app on the remote Sprite and opens it in my browser through a local tunnel." },
];

function FactoryTour() {
  const [step, setStep] = useState(0);
  const last = step === workers.length - 1;
  return (
    <div className="factoryTour" role="group" aria-label="Glass Town worker walkthrough">
      <img src={glassTown + "town.svg"} alt="" />
      <div className="factorySky">
        <span>Factory tour</span>
        <strong>Glass Town</strong>
      </div>
      <div className="factoryPath">
        <i style={{width: step / (workers.length - 1) * 100 + "%"}} />
        {workers.map(({name, icon: Icon}, i) => (
          <button key={name} aria-label={name} title={name} aria-pressed={step === i}
            onClick={() => setStep(i)}><Icon size={20} /></button>
        ))}
      </div>
      <div className="workerInfo" aria-live="polite" aria-atomic="true">
        <strong>{step + 1} / {workers.length}　{workers[step].name}</strong>
        <p>{workers[step].detail}</p>
      </div>
      <button className="workerNext" onClick={() => setStep(last ? 0 : step + 1)}>
        {last ? "Restart tour" : "Next worker"}{last ? <RotateCcw size={16}/> : <ArrowRight size={16}/>}
      </button>
    </div>
  );
}

const gooseFiles = [
  { file: "runner.go", code: "cmd := exec.CommandContext(ctx, \"goose\", \"session\", \"export\",\n\t\"--session-id\", sessionID, \"--format\", \"json\", \"-o\", outPath)" },
  { file: "hooks.go", code: "var nativeHookEvents = []struct {\n\tVerb  string\n\tEvent string\n}{\n\t{HookNameSessionStart, \"SessionStart\"},\n\t{HookNameUserPromptSubmit, \"UserPromptSubmit\"},\n\t{HookNameStop, \"Stop\"},\n\t{HookNameSessionEnd, \"SessionEnd\"},\n}" },
];

function GooseContribution() {
  const [selected, select] = useState(0);
  return (
    <div className="gooseCode">
      <div className="prMeta"><GitMerge size={17}/> Merged · #39 <span>Go · 21 files changed</span></div>
      <div className="fileSwitch" role="group" aria-label="Choose a Go source file">
        {gooseFiles.map(({file}, i) => (
          <button key={file} aria-pressed={i === selected} onClick={() => select(i)}>{file}</button>
        ))}
      </div>
      <pre><code>{gooseFiles[selected].code}</code></pre>
      <p aria-live="polite">{selected === 0
        ? "Goose stores sessions in SQLite. This command exports a single session as JSON for Entire."
        : "These mappings tell Entire when a Goose session starts, receives a prompt, stops or ends."}</p>
    </div>
  );
}

const features = [
  {
    label: "Voice Agent Engineering", project: "Bite Blitz", title: "Can a voice agent keep up with a dinner rush?",
    body: "I built a diner game you play by talking. When my server took too long to move, I tested a smaller decision model. Replay one seating request to see the difference.",
    link: "../writing/voice-latency/index.html", action: "See the benchmark",
  },
  {
    label: "Agentic Engineering", project: "Glass Town", title: "Building a multi-agent software factory",
    body: "I built Glass Town to create demos I could teach and run again months later. I ran two projects in parallel on a persistent remote machine, capped each worker at five minutes and used Entire to trace code changes back to agent sessions.",
    link: glassTown + "index.html", action: "Explore the architecture",
  },
  {
    label: "Open Source", project: "entireio / external-agents", title: "Bringing Goose to Entire",
    body: "I contributed a Go integration that connects Goose coding sessions to Git commits. Developers can trace a change back to the prompts and tool calls that led to it.",
    link: "https://github.com/entireio/external-agents/pull/39", action: "View the merged pull request",
    external: true,
  },
  {
    label: "Community Leadership", project: "Block · Boston, MA", title: "Codename Goose Goes to Boston",
    body: "I co-hosted our first Boston goose meetup at the Cambridge Innovation Center. More than 70 people joined us for demos and hands-on time building and debugging with goose and the Model Context Protocol.",
    link: "https://goose-docs.ai/blog/2025/03/21/goose-boston-meetup/", action: "Read the meetup recap on goose",
    image: "../writing/_assets/de4930292b44e0a3b0d8.jpeg", alt: "Debugging together at a table of laptops during the Boston goose meetup",
    external: true,
  },
  {
    label: "Speaking", project: "GitHub Universe · 2022", title: "Introducing a voice-powered pair programmer",
    body: "On the GitHub Universe stage, I introduced Hey, GitHub, an experiment in writing code with your voice. Years later, I’m still exploring what developers can do with voice AI.",
    link: "https://youtu.be/rJdlmpJ51ik", action: "Watch the keynote",
  },
];

function Replay() {
  const [run, setRun] = useState(0);
  return (
    <div className="race">
      <img className="gameStill" src="../writing/conversational-memory/shift.jpg" alt="Four tables waiting for service in Rizèl’s diner" />
      <div className="raceData">
        <div className="raceTop">
          <span>Time to first movement</span>
          <button onClick={() => setRun(run + 1)}>
            {run ? <RotateCcw size={14}/> : <Play size={14} fill="currentColor"/>}
            {run ? "Replay" : "Run comparison"}
          </button>
        </div>
        <div key={run} className={run ? "running" : ""}>
          {[["Astra", 2171], ["Jev", 784]].map(([name, value]) => (
            <div key={name} className="lane">
              <span>{name}</span>
              <div><i style={{width: (Number(value) / 2171 * 100) + "%", animationDuration: value + "ms"}} /></div>
              <b>{Number(value).toLocaleString("en-US")} ms</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Showcase() {
  const [index, setIndex] = useState(0);
  const item = features[index];
  const target = item.external ? "_blank" : undefined;
  return (
    <div className="portfolioShow">
      <div className="featureNav" role="group" aria-label="Choose a work sample">
        {features.map(({label}, i) => (
          <button key={label} aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>
        ))}
      </div>
      <div key={item.label} className={`feature feature${index}`}>
        <div className="storyCard" aria-live="polite">
          <small>{item.project}</small>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          <a href={item.link} target={target} rel="noopener">{item.action} <ArrowUpRight size={18}/></a>
        </div>
        {index === 0 && <Replay />}
        {index === 1 && <FactoryTour />}
        {item.image && <a className="samplePhoto" href={item.link} target={target} rel="noopener">
          <img src={item.image} alt={item.alt} />
        </a>}
        {index === 2 && <GooseContribution />}
        {index === 4 && <a className="stageTalk" href={item.link}>
          <img src="../github-universe.jpg" alt="Rizèl at GitHub Universe"/>
          <span>▶  Watch on YouTube</span>
        </a>}
      </div>
    </div>
  );
}
