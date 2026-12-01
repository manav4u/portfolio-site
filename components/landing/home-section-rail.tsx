"use client";

import {
  domAnimation,
  LazyMotion,
  m,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  SectionRail,
  type SectionRailCompanionContext,
  type SectionRailProps,
} from "@/components/section-rail";
import { OnePixelMascot } from "@/components/shared/one-pixel-mascot";
import type {
  MascotExpression,
  MascotPose,
} from "@/components/shared/one-pixel-data";
import { trackEvent } from "@/lib/analytics";

const SECTION_MOODS: Record<
  string,
  { expression: MascotExpression; pose: MascotPose }
> = {
  hero: { expression: "idle", pose: "standing" },
  projects: { expression: "focused", pose: "pointing" },
  experience: { expression: "idle", pose: "pointing" },
  socials: { expression: "idle", pose: "waving" },
  skills: { expression: "focused", pose: "standing" },
  about: { expression: "laughing", pose: "standing" },
  github: { expression: "focused", pose: "pointing" },
};

const COMPANION_SIZE = 24;

function RailCompanion({
  activeId,
  activeCenterY,
}: SectionRailCompanionContext) {
  const reduceMotion = useReducedMotion() ?? false;
  const [transitioning, setTransitioning] = useState(false);
  const prevSectionRef = useRef(activeId);
  const y = useSpring(activeCenterY - COMPANION_SIZE / 2, {
    stiffness: 260,
    damping: 28,
    mass: 0.75,
  });

  useEffect(() => {
    const targetY = activeCenterY - COMPANION_SIZE / 2;
    if (reduceMotion) {
      y.jump(targetY);
    } else {
      y.set(targetY);
    }
  }, [activeCenterY, reduceMotion, y]);

  useEffect(() => {
    if (prevSectionRef.current === activeId) return;
    prevSectionRef.current = activeId;
    if (reduceMotion) return;

    const startTimer = window.setTimeout(() => setTransitioning(true), 0);
    const settleTimer = window.setTimeout(() => setTransitioning(false), 440);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(settleTimer);
    };
  }, [activeId, reduceMotion]);

  const settledMood = SECTION_MOODS[activeId] ?? {
    expression: "idle" as const,
    pose: "standing" as const,
  };

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        style={{ y }}
        className="pointer-events-auto absolute top-0 left-[55px] flex items-center"
      >
        <OnePixelMascot
          size={COMPANION_SIZE}
          expression={transitioning ? "surprised" : settledMood.expression}
          pose={transitioning ? "running" : settledMood.pose}
          enableIdleSleep
          stickerBacking
          label={`Pip riding the ${activeId} section — click to dissolve`}
        />
      </m.div>
    </LazyMotion>
  );
}

export function HomeSectionRail(props: SectionRailProps) {
  return (
    <SectionRail
      {...props}
      renderCompanion={(context) => <RailCompanion {...context} />}
      onSectionClick={(targetId, currentId) => {
        trackEvent("section_rail_clicked", {
          target_section_id: targetId,
          current_section_id: currentId,
        });
      }}
    />
  );
}
