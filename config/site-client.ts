import type {
  FooterConfig,
  PersonalInfo,
  PortfolioConfig,
  TrazoColophonConfig,
} from "@/config/types";

// TODO(cutover): set back to "https://manavdev.site" when this replaces the live site.
export const siteUrl = "https://manav-portfolio-chi.vercel.app";

export const personalClientConfig: PersonalInfo = {
  fullName: "Manav Karhale",
  firstName: "Manav",
  avatar: {
    src: "/images/stickers/one-pixel-idle.svg",
    alt: "Pip — one pixel from the site's dither, the site mascot",
    fallback: "MK",
  },
  location: {
    label: "Pune, India",
    timeZone: "Asia/Kolkata",
  },
  githubUsername: "manav4u",
};

export const bannerClientConfig: PortfolioConfig["banner"] = {
  imageSrc: "/images/profile-banner-cutout.webp",
  imageAlt: "Paper cutouts of a keyboard, notebook, paper plane, and coffee cup",
  openSourceUrl: "https://github.com/manav4u",
  openSourceTooltip: "GitHub",
  themeToggleLabel: "Toggle theme",
  themeShortcut: "D",
  themeTooltip: "Toggle theme",
  switchAudioSrc: "/switch.mp3",
};

export const footerClientConfig: FooterConfig = {
  quote: "The soul becomes dyed with the color of its thoughts.",
  attribution: "Marcus Aurelius",
  credit: "Made with <3 and lots of coffee.",
  artwork: {
    src: "/images/footer-garden-strip.webp",
    width: 1264,
    height: 600,
  },
};

export const trazoColophonConfig: TrazoColophonConfig = {
  label: "Explore the Trazo sticker library",
  ctaLabel: "Explore Trazo",
  href: "https://www.npmjs.com/package/trazo-stickers",
};
