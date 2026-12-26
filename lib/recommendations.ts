const angieOpening = "I've worked with a lot of talented people, but every so often you come across someone who raises the bar for everyone around them. Rizèl is one of those people.";
const angieEngineering = "She is a brilliant engineer who consistently delivers high impact work with both speed and thoughtfulness. She is also the most creative person I've ever worked with. But what I love most is that she doesn't just toss good ideas on the table, she executes with precision.";

type Recommendation = {
  photo?: string;
  personalMessage?: boolean;
  name: string;
  role: string;
  excerpt: string;
  paragraphs?: string[];
  post?: string;
};

export const recommendations: Recommendation[] = [
  {
    photo: "angie.png",
    name: "Angie Jones",
    role: "VP, Agentic AI Foundation, and my former manager",
    excerpt: `${angieOpening}\n\n${angieEngineering}`,
    paragraphs: [
      angieOpening,
      `${angieEngineering} In fact, most times, the results are way better than you could have imagined.`,
      "Rizèl is a natural leader. She sees gaps, steps in, takes ownership, and drives initiatives forward. She's someone others look up to, both inside and outside of her immediate workplace. Her work earns respect, and her approach sets a standard.",
      "All of this makes Rizèl an exceptional Developer Relations Engineer, in fact she's one of the best in the industry!",
      "Managing Rizèl has been one of the highlights of my career, and I hope to get a chance to work with her again in the future.",
    ],
  },
  {
    photo: "evelyn.png",
    name: "Evelyn Maguire",
    role: "Worked with me on Goose at Block",
    excerpt: "Rizel is a high energy master technician who creates great developer content, and is an absolute joy to work with.",
    paragraphs: [
      "I worked closely with Rizel while open sourcing a project of mine at Block and while working briefly on the Goose project. Rizel is a high energy master technician who creates great developer content, and is an absolute joy to work with. She was always finding new and exciting ways to get our little Salesforce team involved in DevRel content, which gave us an opportunity to showcase ourselves as a best in class Salesforce development team and was also a ton of fun.",
    ],
  },
  {
    photo: "amanda.jpg",
    name: "Amanda Tan",
    role: "Staff Solutions Engineer at Entire",
    personalMessage: true,
    excerpt: "I have so much respect for how Rizèl works and advocates for others! I saw her laying down the ladder for others to be able to thrive and get access to opportunities/get their flowers!! Any company is SO lucky to have her.",
  },
  {
    photo: "mark.png",
    name: "Mark Littlewood",
    role: "Business of Software Conference",
    excerpt: "Rizel is a force of nature - a wonderful combination of smart, driven, thoughtful, friendly, committed, helpful and committed to ideas and causes she believes in. She gets things done and seems to be able to manage to juggle multiple projects with ease.",
  },
  {
    photo: "ludmyla.png",
    name: "Ludmyla Almeida Greer",
    role: "Sr. Product Designer, Salesforce",
    excerpt: "Rizel is a true leader, I had the pleasure to work with Rizel on a project for the Hack.Alumni website. Rizel's demonstrated a high ability to manage different teams and motivate everyone to get the job done. She is empathetic and assertive when needed. Any employer would be lucky to have her on their team.",
  },
  {
    photo: "tejas.jpg",
    name: "Tejas Kumar",
    role: "@TejasKumar_",
    excerpt: "@blackgirlbytes’ talk about @github copilot is so extremely engaging! Rizèl is drawing some great parallels… Very very insightful and useful content!",
    post: "https://x.com/TejasKumar_/status/1804276483260854779",
  },
  {
    photo: "nabors.jpg",
    name: 'R "Nearest" Nabors',
    role: "@rachelnabors",
    excerpt: "Goose is my favorite opensource agent harness, and Rizel is one of my fave builders!",
    post: "https://x.com/rachelnabors/status/2040090548552262140",
  },
  {
    photo: "nick.png",
    name: "Nick DeJesus",
    role: "My mentor at Resilient Coders and teammate at Block & Deepgram",
    excerpt: "Watching Rizel's career run from day 1 is one of the most inspiring things I've ever seen.",
    post: "https://x.com/Dayhaysoos/status/2031400612282138659",
  },
];
