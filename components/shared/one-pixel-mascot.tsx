"use client";

import { domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { playMascotPopSound } from "@/lib/mascot-sound";
import { useMascotIdle } from "@/lib/use-mascot-idle";
import {
  buildDieCutOutlineCells,
  buildOnePixelGrid,
  MASCOT_CSS_FILLS,
  type MascotExpression,
  type MascotPose,
} from "./one-pixel-data";
import styles from "./one-pixel-mascot.module.css";

export interface OnePixelMascotProps {
  /** Rendered width and height in CSS pixels (crisp from 16 to 300). */
  size?: number;
  expression?: MascotExpression;
  pose?: MascotPose;
  /** Enables hover expression, click Bayer dissolve trick, and button semantics. */
  interactive?: boolean;
  /** Waves on mount right after the hero dither cascade settles. */
  playWaveOnMount?: boolean;
  /** Enables page-inactivity sleep + edge dissolve until next interaction. */
  enableIdleSleep?: boolean;
  idleSleepMs?: number;
  /** Plays the subtle pop audio when clicked. */
  sound?: boolean;
  /** Optional subtle die-cut sticker halo behind Pip. */
  stickerBacking?: boolean;
  label?: string;
  className?: string;
  onClick?: () => void;
}

const HOVER_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 26,
  mass: 0.6,
} as const;

export function OnePixelMascot({
  size = 48,
  expression = "idle",
  pose = "standing",
  interactive = true,
  playWaveOnMount = false,
  enableIdleSleep = false,
  idleSleepMs = 14000,
  sound = true,
  stickerBacking = false,
  label = "Pip, the One Pixel mascot — click to dissolve",
  className,
  onClick,
}: OnePixelMascotProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [hovered, setHovered] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [greetingActive, setGreetingActive] = useState(false);
  const [animFrame, setAnimFrame] = useState<0 | 1>(0);
  const [dissolvePhase, setDissolvePhase] = useState<"none" | "out" | "in">("none");
  const [reducedFlash, setReducedFlash] = useState(false);
  const timersRef = useRef<number[]>([]);

  const { isAsleep, justWoke, wake } = useMascotIdle(
    idleSleepMs,
    enableIdleSleep && !reduceMotion,
  );

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  // Optional hero wave sequence right after HeroFluidDither's 0.65s appear cascade.
  useEffect(() => {
    if (!playWaveOnMount || reduceMotion) return;

    const startTimer = window.setTimeout(() => {
      setGreetingActive(true);
      setAnimFrame(0);
    }, 620);

    const f1 = window.setTimeout(() => setAnimFrame(1), 880);
    const f2 = window.setTimeout(() => setAnimFrame(0), 1140);
    const f3 = window.setTimeout(() => setAnimFrame(1), 1400);
    const f4 = window.setTimeout(() => setAnimFrame(0), 1660);
    const endTimer = window.setTimeout(() => {
      setGreetingActive(false);
    }, 2050);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(f1);
      window.clearTimeout(f2);
      window.clearTimeout(f3);
      window.clearTimeout(f4);
      window.clearTimeout(endTimer);
    };
  }, [playWaveOnMount, reduceMotion]);

  // Stride frame ticker when running.
  useEffect(() => {
    if (pose !== "running" || reduceMotion) return;
    const interval = window.setInterval(() => {
      setAnimFrame((prev) => (prev === 0 ? 1 : 0));
    }, 150);
    return () => window.clearInterval(interval);
  }, [pose, reduceMotion]);

  // Crisp pixel blink every ~4.8s when awake.
  useEffect(() => {
    if (reduceMotion || isAsleep || expression === "sleepy") {
      return;
    }

    let blinkEndTimer: number | null = null;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkEndTimer = window.setTimeout(() => setBlinking(false), 130);
    }, 4800);

    return () => {
      window.clearInterval(interval);
      if (blinkEndTimer !== null) window.clearTimeout(blinkEndTimer);
    };
  }, [expression, isAsleep, reduceMotion]);

  const resolvedPose: MascotPose = isAsleep
    ? "asleep-dissolving"
    : greetingActive
      ? "waving"
      : pose;

  const resolvedExpression: MascotExpression = isAsleep
    ? "sleepy"
    : justWoke
      ? "surprised"
      : reducedFlash
        ? "laughing"
        : hovered && expression !== "sad"
          ? "laughing"
          : greetingActive
            ? "laughing"
            : expression;

  const cells = useMemo(
    () =>
      buildOnePixelGrid(resolvedExpression, resolvedPose, {
        frame: animFrame,
      }),
    [animFrame, resolvedExpression, resolvedPose],
  );

  const outlineCells = useMemo(
    () => (stickerBacking ? buildDieCutOutlineCells(cells) : []),
    [cells, stickerBacking],
  );

  const handleTrigger = () => {
    if (!interactive) return;
    if (enableIdleSleep) wake();
    onClick?.();

    if (sound) {
      playMascotPopSound();
    }

    if (reduceMotion) {
      setReducedFlash(true);
      const t = window.setTimeout(() => setReducedFlash(false), 450);
      timersRef.current.push(t);
      return;
    }

    if (dissolvePhase !== "none") return;

    setDissolvePhase("out");
    const inTimer = window.setTimeout(() => {
      setDissolvePhase("in");
    }, 310);
    const doneTimer = window.setTimeout(() => {
      setDissolvePhase("none");
    }, 660);
    timersRef.current.push(inTimer, doneTimer);
  };

  const canBob =
    !reduceMotion &&
    !isAsleep &&
    dissolvePhase === "none" &&
    (resolvedPose === "standing" || resolvedPose === "pointing");

  const svgNode = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={stickerBacking ? "-2 -2 20 20" : "0 0 16 16"}
      width={size}
      height={size}
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
      data-dissolve={dissolvePhase}
      data-asleep={isAsleep || resolvedPose === "asleep-dissolving"}
      className={cn(styles.svg, canBob && styles.bobbing)}
    >
      {stickerBacking && (
        <g className={styles.backing}>
          <g fill="rgb(var(--footer-earth-deep))" opacity="0.16" transform="translate(0 1)">
            {outlineCells.map((cell) => (
              <rect
                key={`shadow-${cell.x}-${cell.y}`}
                x={cell.x}
                y={cell.y}
                width={1}
                height={1}
              />
            ))}
          </g>
          <g fill="rgb(var(--footer-earth-cloud))">
            {outlineCells.map((cell) => (
              <rect
                key={`halo-${cell.x}-${cell.y}`}
                x={cell.x}
                y={cell.y}
                width={1}
                height={1}
              />
            ))}
          </g>
        </g>
      )}

      {cells.map((cell) => {
        const isEyeBlinkHidden =
          blinking &&
          cell.role === "eye" &&
          !isAsleep &&
          resolvedExpression !== "sleepy" &&
          resolvedExpression !== "laughing";

        const delayMs =
          dissolvePhase === "out"
            ? Math.round(cell.bayer * 190)
            : dissolvePhase === "in"
              ? Math.round((1 - cell.bayer) * 190)
              : Math.round(cell.bayer * 900);

        const pixelStyle = {
          "--scatter-x": `${cell.scatterX}px`,
          "--scatter-y": `${cell.scatterY}px`,
          "--bayer-delay": `${delayMs}ms`,
        } as CSSProperties;

        return (
          <rect
            key={`${cell.x}-${cell.y}-${cell.role}`}
            x={cell.x}
            y={cell.y}
            width={1}
            height={1}
            fill={
              isEyeBlinkHidden
                ? MASCOT_CSS_FILLS.deep
                : MASCOT_CSS_FILLS[cell.tone]
            }
            style={pixelStyle}
            className={cn(
              styles.pixel,
              cell.perimeter && styles.edgePixel,
              cell.role === "zzz" && styles.zzzPixel,
            )}
          />
        );
      })}
    </svg>
  );

  if (!interactive) {
    return (
      <span className={cn(styles.mascot, className)} aria-hidden="true">
        {svgNode}
      </span>
    );
  }

  return (
    <LazyMotion features={domAnimation}>
      <m.button
        type="button"
        aria-label={label}
        title={label}
        onClick={handleTrigger}
        onPointerEnter={() => {
          setHovered(true);
          if (enableIdleSleep) wake();
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => {
          setHovered(true);
          if (enableIdleSleep) wake();
        }}
        onBlur={() => setHovered(false)}
        whileHover={reduceMotion ? undefined : { y: -2, scale: 1.06 }}
        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
        transition={HOVER_SPRING}
        className={cn(
          styles.mascot,
          "cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className,
        )}
      >
        {svgNode}
      </m.button>
    </LazyMotion>
  );
}
