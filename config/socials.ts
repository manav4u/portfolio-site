import type { SocialLink } from "@/config/types";

export const socialSectionConfig = {
  title: "Socials",
};

export const socialsConfig: SocialLink[] = [
  {
    id: "github",
    platform: "GitHub",
    handle: "@manav4u",
    href: "https://github.com/manav4u",
    icon: "github",
    action: "external",
    order: 1,
    enabled: true,
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    handle: "Manav Karhale",
    href: "https://www.linkedin.com/in/manav-karhale",
    icon: "linkedin",
    action: "external",
    tooltipDefault: "Connect on LinkedIn",
    order: 2,
    enabled: true,
  },
  {
    id: "x",
    platform: "X (Twitter)",
    handle: "@ManavShips",
    href: "https://x.com/ManavShips",
    icon: "x",
    action: "external",
    tooltipDefault: "Message on X",
    order: 3,
    enabled: true,
  },
  {
    id: "email",
    platform: "Email",
    handle: "Hi@manav4u.tech",
    href: "mailto:Hi@manav4u.tech",
    icon: "gmail",
    action: "mailto",
    tooltipDefault: "Send email",
    order: 4,
    enabled: true,
  },
];
