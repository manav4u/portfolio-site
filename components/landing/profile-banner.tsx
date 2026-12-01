"use client";

import { OnePixelMascot } from "@/components/shared/one-pixel-mascot";
import { profileBannerConfig } from "@/config/profile-banner";
import { HeroFluidDither } from "./hero-fluid-dither";
import styles from "./profile-banner.module.css";

export function ProfileBanner() {
  return (
    <div className="relative">
      <div
        className={styles.waveStage}
        role="img"
        aria-label={profileBannerConfig.label}
      >
        <HeroFluidDither className={styles.waveCanvas} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 z-10 flex justify-start px-6">
        <div className="pointer-events-auto">
          <OnePixelMascot
            size={42}
            playWaveOnMount
            enableIdleSleep
            stickerBacking
            label="Pip, Manav's pixel companion — click to dissolve"
          />
        </div>
      </div>
    </div>
  );
}
