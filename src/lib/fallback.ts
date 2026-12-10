import type { Content } from "../types";

// Shown when the database is empty or unreachable. Replace with your real details.
export const fallback: Content = {
  settings: {
    name: "Vivek Kandoliya",
    role: "Full-stack developer",
    tagline: "I build fast, playful web apps and care about the details people actually notice.",
    available: "Open to new projects",
    email: "vivekkandoliya123@gmail.com",
    links: [
      { label: "GitHub", href: "https://github.com/yourname" },
      { label: "LinkedIn", href: "https://linkedin.com/in/yourname" },
    ],
  },
  skills: [
    { group: "Frontend", name: "React" }, { group: "Frontend", name: "TypeScript" }, { group: "Frontend", name: "Tailwind" },
    { group: "Backend", name: "Node.js" }, { group: "Backend", name: "MongoDB" },
  ],
  projects: [
    { title: "Project One", year: "2026", blurb: "What it does and who it helps, in a sentence or two.", tech: ["React", "Node.js"], live: "https://example.com", repo: "https://github.com/yourname/one" },
  ],
  achievements: [{ year: "2026", title: "Hackathon winner", detail: "1st place out of 120 teams." }],
  gallery: [],
  resumes: [],
  reviews: [],
};
