export const glassTown = "../writing/welcome-to-glass-town-building-a-software-factory-with-a-paper-trail/";

export const features = [
  {
    label: "Voice Agent Engineering", title: "Making a voice agent respond faster",
    body: "I built Bite Blitz, a diner game you play by talking. When my server took too long to move, I tested a smaller decision model. Replay one seating request to see the difference.",
    link: "../writing/voice-latency/index.html", action: "See the benchmark",
  },
  {
    label: "Agentic Engineering", title: "Building a multi-agent software factory",
    body: "I built Glass Town to create demos I could teach and run again months later. I ran two projects in parallel on a persistent remote machine, capped each worker at five minutes and used Entire to trace code changes back to agent sessions.",
    link: glassTown + "index.html", action: "Explore the architecture",
  },
  {
    label: "Open Source", title: "Bringing Goose to Entire",
    body: "I contributed a Go integration that connects Goose coding sessions to Git commits. Developers can trace a change back to the prompts and tool calls that led to it.",
    link: "https://github.com/entireio/external-agents/pull/39", action: "View the merged pull request",
    external: true,
  },
  {
    label: "Community Leadership", title: "Codename Goose Goes to Boston",
    body: "I co-hosted Block’s first Boston goose meetup at the Cambridge Innovation Center. More than 70 people joined us for demos and hands-on time building and debugging with goose and the Model Context Protocol.",
    link: "https://goose-docs.ai/blog/2025/03/21/goose-boston-meetup/", action: "Read the meetup recap on goose",
    image: "../writing/_assets/de4930292b44e0a3b0d8.jpeg", alt: "Debugging together at a table of laptops during the Boston goose meetup",
    external: true,
  },
  {
    label: "Speaking", title: "Introducing a voice-powered pair programmer",
    body: "On stage at GitHub Universe 2022, I introduced Hey, GitHub, an experiment in writing code with your voice. Years later, I’m still exploring what developers can do with voice AI.",
    link: "https://youtu.be/rJdlmpJ51ik", action: "Watch the keynote",
    image: "../github-universe.jpg", alt: "Rizèl at GitHub Universe",
  },
];
