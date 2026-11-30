import type { ExperienceItem } from "@/config/types";

export const experienceSectionConfig = {
  title: "Experience",
};


export const experienceConfig: ExperienceItem[] = [
  {
    id: "iic-sit",
    role: "Software Team Member",
    company: "Institution's Innovation Council, SIT Lonavala",
    summary:
      "Builds software with the institute's innovation council team.",
    order: 2,
    enabled: true,
  },
  {
    id: "sit-acm",
    role: "Web & Design Team Member",
    company: "SIT ACM Student Chapter",
    summary:
      "Works across the web team and the Design & Creativity team; designed the posters for the Code & Commit 2K26 event.",
    order: 3,
    enabled: true,
  },
];
