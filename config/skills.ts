import type { SkillCategoryConfig, SkillItem } from "@/config/types";

export const skillsSectionConfig = {
  title: "Stack",
  categories: [
    { id: "language", label: "Language" },
    { id: "frontend", label: "Frontend" },
    { id: "backend", label: "Ship" },
    { id: "workflow-ai", label: "Workflow & AI" },
  ] as SkillCategoryConfig[],
};

export const skillsConfig: SkillItem[] = [
  // Language
  {
    id: "typescript",
    name: "TypeScript",
    icon: "typescript",
    category: "language",
    order: 1,
    enabled: true,
  },
  {
    id: "javascript",
    name: "JavaScript",
    icon: "javascript",
    category: "language",
    order: 2,
    enabled: true,
  },
  {
    id: "python",
    name: "Python",
    icon: "python",
    category: "language",
    order: 3,
    enabled: true,
  },

  // Frontend
  {
    id: "react",
    name: "React",
    icon: "react",
    category: "frontend",
    order: 4,
    enabled: true,
  },
  {
    id: "nextjs",
    name: "Next.js",
    icon: "nextjs",
    category: "frontend",
    order: 5,
    enabled: true,
  },
  {
    id: "vite",
    name: "Vite",
    icon: "vite",
    category: "frontend",
    order: 6,
    enabled: true,
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    icon: "tailwind",
    category: "frontend",
    order: 7,
    enabled: true,
  },

  // Ship
  {
    id: "git-github",
    name: "Git & GitHub",
    icon: "git",
    category: "backend",
    order: 8,
    enabled: true,
  },
  {
    id: "vercel",
    name: "Vercel",
    icon: "vercel",
    category: "backend",
    order: 9,
    enabled: true,
  },
  {
    id: "cloudflare",
    name: "Cloudflare",
    icon: "cloudflare",
    category: "backend",
    order: 10,
    enabled: true,
  },

  // Workflow & AI
  {
    id: "cursor",
    name: "Cursor",
    icon: "cursor",
    category: "workflow-ai",
    order: 11,
    enabled: true,
  },
  {
    id: "claude",
    name: "Claude",
    icon: "claude",
    category: "workflow-ai",
    order: 12,
    enabled: true,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    icon: "openai",
    category: "workflow-ai",
    order: 13,
    enabled: true,
  },
  {
    id: "gemini",
    name: "Gemini",
    icon: "gemini",
    category: "workflow-ai",
    order: 14,
    enabled: true,
  },
];
