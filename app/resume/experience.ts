export const skills = ["Leadership", "Engineering", "Developer advocacy", "Technical writing", "Open source"] as const;
export type Skill = typeof skills[number];

type Position = {
  title: string;
  period?: string;
  highlights: [string, ...Skill[]][];
};

export type Employer = {
  company: string;
  period: string;
  positions: Position[];
  metrics?: [string, string][];
  photo: [image: string, alt: string, caption: string, href: string];
  work?: [string, string][];
};

const article = (slug: string) => "../writing/" + slug + "/index.html";

export const experience: Employer[] = [
  {
    company: "Deepgram", period: "Dec 2026 – Present",
    photo: ["../resume/bite-blitz.webp", "Four customers waiting at booths in a voice-controlled diner game", "Bite Blitz · Personal project", article("voice-latency")],
    positions: [{
      title: "Staff Developer Advocate",
      highlights: [
        ["Help developers build conversational voice agents with a focus on speech recognition, response time and conversational memory.", "Developer advocacy", "Engineering"],
        ["In my personal project Bite Blitz, I benchmarked how quickly a spoken command moves a character and documented how Pipecat carries context between turns.", "Engineering", "Technical writing"],
      ],
    }],
    work: [
      ["Measuring voice agent latency", article("voice-latency")],
      ["Managing conversational memory", article("conversational-memory")],
    ],
  },
  {
    company: "Entire", period: "Mar – Dec 2026",
    photo: ["../resume/entire-101.webp", "Rizèl presenting Your First Checkpoint in Entire 101", "Entire 101 · Episode 2", "https://www.youtube.com/watch?v=ehWDtXYFZ2Y"],
    metrics: [["450 → 2,000+", "Discord members in four months"], ["3", "DevRel team members"]],
    positions: [{
      title: "Head of Developer Relations",
      highlights: [
        ["Joined as employee 33 and the first go-to-market hire. Built and led a three-person team responsible for developer education, documentation, launches and community.", "Leadership", "Developer advocacy"],
        ["Launched Entire Insiders so developers could test new features directly with Product and Engineering.", "Leadership", "Developer advocacy"],
        ["Led documentation strategy and created Entire 101, a video series showing developers how to use the CLI in their own repositories.", "Technical writing", "Developer advocacy"],
      ],
    }, {
      title: "Principal Developer Advocate",
      highlights: [
        ["Contributed the Go integration that connects goose coding sessions to Entire checkpoints. Fixed transcript display for external agents in the CLI.", "Engineering", "Open source"],
        ["Built a release notes workflow that checks feature flags across repositories and validates the agent’s draft before sending it to Slack.", "Engineering", "Technical writing"],
      ],
    }],
    work: [
      ["Entire 101 · Create a checkpoint", "https://www.youtube.com/watch?v=ehWDtXYFZ2Y"],
      ["Merged PR · Goose integration", "https://github.com/entireio/external-agents/pull/39"],
      ["Merged PR · External agent transcripts", "https://github.com/entireio/cli/pull/1421"],
      ["Automating release notes in CI", article("how-i-put-my-agent-in-ci-to-automate-release-notes")],
    ],
  },
  {
    company: "Block", period: "Sep 2023 – Mar 2026",
    photo: ["../resume/goose-boston.webp", "The goose team at the Boston meetup", "Boston · First goose meetup, 2025", "https://goose-docs.ai/blog/2025/03/21/goose-boston-meetup/"],
    metrics: [["50K+", "goose stars"], ["5K+", "forks"], ["500+", "contributors"]],
    positions: [{
      title: "Developer Relations Lead, Open Source", period: "Mar 2025 – Mar 2026",
      highlights: [
        ["Promoted to lead nine people across developer advocacy, technical writing and community. Helped grow goose while continuing to contribute code.", "Leadership", "Open source"],
        ["Piloted a meetup program and built playbooks and tools that teams could use across more than 10 global markets.", "Leadership", "Developer advocacy"],
        ["Shipped Copy as Markdown and llms.txt for the goose docs. Created Advent of AI and led Block’s Hacktoberfest programming.", "Technical writing", "Developer advocacy", "Open source"],
        ["Fixed an MCP deadlock in Rust that prevented users from responding to tool requests. Added a countdown in the desktop app.", "Open source", "Engineering"],
      ],
    }, {
      title: "Staff Developer Advocate, Applied AI", period: "Nov 2024 – Mar 2025",
      highlights: [
        ["Helped developers get started with goose through model selection demos and hands-on workshops, including our first Boston meetup for more than 70 attendees.", "Developer advocacy", "Open source"],
      ],
    }, {
      title: "Staff Developer Advocate, TBD", period: "Sep 2023 – Nov 2024",
      highlights: [
        ["Prepared developers for Web5 SDK releases with Next.js reference apps using decentralized identifiers and verifiable credentials.", "Engineering", "Open source"],
        ["Hosted about 34 tbdTV livestreams and wrote guides and examples across four SDKs.", "Technical writing", "Developer advocacy"],
      ],
    }],
    work: [
      ["Merged PR · Fixing an MCP deadlock", "https://github.com/aaif-goose/goose/pull/6650"],
      ["Advent of AI", article("announcing-advent-of-ai")],
      ["Codename Goose Goes to Boston", "https://goose-docs.ai/blog/2025/03/21/goose-boston-meetup/"],
      ["Illustrated guide to verifiable credentials", article("a-beginner-friendly-illustrated-guide-to-verifiable-credentials")],
    ],
  },
  {
    company: "GitHub", period: "Sep 2021 – Sep 2023",
    photo: ["../github-universe.jpg", "Rizèl on stage introducing Hey, GitHub", "GitHub Universe · 2022", "https://youtu.be/rJdlmpJ51ik"],
    positions: [{
      title: "Developer Advocate", period: "Mar – Sep 2023",
      highlights: [
        ["Led O’Reilly’s Level Up with GitHub Copilot training for developers and enterprise teams. The online sessions drew the program’s highest attendance.", "Developer advocacy", "Leadership"],
        ["Built demos and wrote tutorials using Copilot, GitHub APIs, Actions and JavaScript.", "Engineering", "Technical writing"],
      ],
    }, {
      title: "Junior Developer Advocate", period: "Sep 2021 – Mar 2023",
      highlights: [
        ["Introduced Hey, GitHub, an experimental voice-powered AI pair programmer, in a GitHub Universe keynote.", "Developer advocacy"],
        ["Hosted Open Source Friday, paired with contributors live and contributed to projects including Astro and Open Sauced.", "Open source", "Developer advocacy", "Engineering"],
        ["Served on the Blacktocats leadership team and delivered professional development workshops.", "Leadership"],
      ],
    }],
    work: [
      ["Watch the Universe keynote", "https://youtu.be/rJdlmpJ51ik"],
      ["Open Source Friday · Slinkity and TinaCMS", article("open-source-friday-recap-slinkity-and-tinacms")],
      ["Writing better Copilot prompts", article("how-to-write-better-prompts-for-github-copilot")],
    ],
  },
  {
    company: "G{Code} House", period: "Nov 2018 – Nov 2024 · Part-time",
    photo: ["../resume/gcode-classroom.png", "Students at desktop computers during a G{Code} class in a glass-walled computer lab", "G{Code} House · In the classroom", "../resume/gcode-classroom.png"],
    work: [["Automating GitHub organization invitations with Probot", article("automating-github-org-invitations")]],
    positions: [{
      title: "Advisor and Board Member", period: "Apr 2022 – Nov 2024",
      highlights: [["Supported the transition to new program leadership and introduced GitHub Codespaces as an option for classroom instruction.", "Leadership", "Developer advocacy"]],
    }, {
      title: "Director of Programming", period: "Mar 2021 – Apr 2022",
      highlights: [["Led an immersive web development program for aspiring software engineers and doubled student recruitment.", "Leadership", "Developer advocacy"]],
    }, {
      title: "Director of Curriculum and Engagement", period: "Nov 2018 – Mar 2021",
      highlights: [["Developed the introductory web curriculum, taught HTML, CSS and JavaScript, and helped raise over $50,000 for renovations.", "Leadership", "Developer advocacy", "Technical writing"]],
    }],
  },
  {
    company: "botany.io", period: "Jan – Jun 2021",
    photo: ["../resume/botany.jpeg", "botany.io logo", "botany.io on LinkedIn", "https://www.linkedin.com/company/botany-io/"],
    positions: [{title: "Software Engineer", highlights: [["Worked on software to help development teams support engineers’ professional growth.", "Engineering"]]}],
  },
  {
    company: "Hi Marley", period: "Feb 2019 – Jan 2021",
    photo: ["../resume/translation.svg", "An example message about receiving photos translated from English to Spanish", "AutoTranslate · Illustrated example", "https://assets.himarley.com/wp-content/uploads/2022/11/Translation-Data-Sheet.pdf#page=2"],
    positions: [{title: "Software Engineer", highlights: [
      ["Led engineering for AutoTranslate, using AWS Translate to help insurance professionals and policyholders communicate across languages.", "Engineering", "Leadership"],
      ["Built the SideChat beta backend with Node.js and AWS Lambda. Introduced database migration standards and automated UI tests.", "Engineering"],
    ]}],
  },
];

export const earlierRoles = [
  ["Madison Park Technical Vocational High School", "Board Chair, Computer Science Program", "Oct 2019 – Jan 2023", "Leadership"],
  ["Hack.Diversity", "Product and Technical Lead, Alumni Leadership Council", "Jan 2020 – Jun 2021", "Leadership"],
  ["Skillist", "Content Marketing Intern", "Feb 2018 – Aug 2019", "Technical writing"],
  ["Veson Nautical", "Software Engineer Intern → Associate Software Developer", "Jul 2018 – Feb 2019", "Engineering"],
  ["Formlabs", "Business Systems Analyst Intern", "Apr – Jul 2018", "Engineering"],
  ["Resilient Coders", "Full Stack Web Development Bootcamp", "Jan – Apr 2018", "Engineering"],
  ["HubSpot", "Help Desk Technician", "May – Dec 2017", "Engineering"],
  ["Hack.Diversity", "IT Fellow", "Jan – Aug 2017", "Engineering"],
] as const;

export const qualifications = [
  {
    "title": "Technical skills",
    "items": [
      "JavaScript, TypeScript, React, Node.js, SQL, MongoDB, AWS, Git, CI/CD",
      "Voice AI, MCP, Claude Code, Codex, goose, agent workflows"
    ]
  },
  {
    "title": "Education & recognition",
    "items": [
      "BS in Computer Science · Boston University, Metropolitan College",
      "Associate’s degree in Computer and Information Systems · Bunker Hill Community College",
      "Level Up From Software Engineer to AI Engineer · Maven, 2025",
      "BostonInno’s 25 Under 25"
    ]
  }
];
