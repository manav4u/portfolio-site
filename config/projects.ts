import type { Project } from "@/config/types";

export const projectsSectionConfig = {
  title: "Work",
  liveButtonLabel: "Live site",
  sourceButtonLabel: "Source code",
};

export const projectsConfig: Project[] = [
  {
    id: "preptracker",
    title: "PrepTracker",
    tagline: "Exam-time study tracker for SPPU students",
    description:
      "Syllabus coverage, revision queue, tasks and marks for SPPU engineering students, with a public syllabus library. Data stays in the browser.",
    content:
      "PrepTracker is built for SPPU engineering students across all years: pick your year, branch and semester, track every unit, plan revision with daily targets, and calculate SGPA on the official grade table. It runs fully in the browser as an installable app, with a public syllabus library built from official SPPU documents.",
    image: "/preptracker.png",
    imageAlt: "PrepTracker homepage",
    imageTone: "light",
    liveUrl: "https://preptracker.manavdev.site",
    tags: ["React", "Vite", "Education", "PWA"],
    year: 2026,
    status: "shipped",
    category: "Education",
    order: 1,
    enabled: true,
  },
  {
    id: "toolpaper",
    title: "Toolpaper",
    tagline: "curl to code, in the browser",
    description:
      "Turns any curl command into ready-to-use code across 18 languages and libraries, with client-side scrubbing of tokens and API keys.",
    content:
      "Paste a curl command and get working code in 18 targets, from Python requests to Rust reqwest. Toolpaper parses curl flags properly, scrubs credentials client-side, and explains or runs the request without anything leaving the browser.",
    image: "/toolpaper.png",
    imageAlt: "Toolpaper homepage",
    imageTone: "dark",
    liveUrl: "https://toolpaper.manavdev.site",
    tags: ["TypeScript", "Developer Tools", "Privacy"],
    year: 2026,
    status: "shipped",
    category: "Developer tools",
    order: 2,
    enabled: true,
  },
  {
    id: "gg-buddy",
    title: "gg-buddy",
    tagline: "A visual Git & GitHub course",
    description:
      "A beginner-friendly course that teaches Git and GitHub visually, chapter by chapter.",
    content:
      "gg-buddy teaches Git and GitHub to complete beginners with visual explanations instead of walls of terminal output, from the first commit to pull requests.",
    image: "/ggbuddy.png",
    imageAlt: "gg-buddy course homepage",
    imageTone: "light",
    liveUrl: "https://git.manavdev.site",
    tags: ["Education", "Git", "Course"],
    year: 2026,
    status: "shipped",
    category: "Education",
    order: 3,
    enabled: true,
  },
  {
    id: "lawless",
    title: "LAWLESS",
    tagline: "2D multi-agent physics simulation",
    description:
      "A batched 2D environment where the laws of physics change mid-episode, built to train and benchmark agents. Open source, in active development.",
    content:
      "LAWLESS is a 2D multi-agent environment with shifting gravity, energy limits, extraction zones and eight-ray lidar observations. It runs on CPU and CUDA and is validated on free Colab GPUs. Built phase by phase in the open.",
    image: "/lawless.png",
    imageAlt: "LAWLESS repository",
    imageTone: "dark",
    githubUrl: "https://github.com/manav4u/LAWLESS",
    tags: ["Python", "Simulation", "Reinforcement Learning"],
    year: 2026,
    status: "building",
    category: "Simulation",
    order: 4,
    enabled: true,
  },
];
