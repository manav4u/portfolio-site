"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

/* Geometry is in cell units: one unit is one day cell, so the grid stays
   GitHub's square grid at any rendered size. */
const GAP = 0.18; // paper between cells

/* The card's surface is a halftone screen: one lattice per ink at its own
   screen angle, so the inks overprint each other and the field carries more
   tones than there are inks. */
const PITCH = 6; // px between dots

/* GitHub's ramp in the site's ink: the empty step plus four steps above zero. */
const STEP_OPACITY = [0.16, 0.32, 0.48, 0.64, 0.82];

function stepFor(count: number) {
  if (count <= 0) return 0;
  if (count < 5) return 1;
  if (count < 15) return 2;
  if (count < 50) return 3;
  return 4;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Cell = { x: number; y: number; step: number; count: number };
type Dot = { x: number; y: number; r: number };
type Rect = { x: number; y: number; w: number; h: number };

/* Two ink sets, same field, same everything else. */
type Ink = {
  name: string;
  light: string;
  dark: string;
  angle: number;
  opacity: { light: number; dark: number };
  density: (s: Sampler) => (x: number, y: number) => number;
};

type Sampler = {
  w: number;
  h: number;
  graph: Rect | null;
  cols: number;
  dataAt: (x: number, y: number) => number; // -1 outside the graph, else 0..1
  ambient: (x: number, y: number) => number; // 0..1, light at the type end
};

const VARIANTS: Record<"A" | "B", { label: string; note: string; inks: Ink[] }> = {
  A: {
    label: "A",
    note: "blue + vermilion",
    inks: [
      {
        name: "vermilion",
        light: "oklch(0.63 0.17 38)",
        dark: "oklch(0.72 0.15 45)",
        angle: 15,
        opacity: { light: 0.5, dark: 0.58 },
        density: (s) => (x, y) => {
          const d = s.dataAt(x, y);
          return clamp(s.ambient(x, y) * 1.5 + (d > 0 ? 0.06 + 0.14 * d : 0), 0, 1);
        },
      },
      {
        name: "blue",
        light: "var(--primary)",
        dark: "var(--primary)",
        angle: 75,
        opacity: { light: 0.64, dark: 0.7 },
        density: (s) => (x, y) => {
          const d = s.dataAt(x, y);
          if (d < 0) return clamp(0.04 + 0.3 * s.ambient(x, y), 0, 1);
          return clamp(0.26 + 0.74 * d, 0, 1);
        },
      },
    ],
  },
  B: {
    label: "B",
    note: "riso: blue + magenta + yellow",
    inks: [
      {
        name: "yellow",
        light: "oklch(0.86 0.14 95)",
        dark: "oklch(0.88 0.13 95)",
        angle: 0,
        opacity: { light: 0.45, dark: 0.48 },
        density: (s) => (x, y) => clamp(0.18 + 0.3 * s.ambient(x, y), 0, 1),
      },
      {
        name: "magenta",
        light: "oklch(0.62 0.23 355)",
        dark: "oklch(0.7 0.2 355)",
        angle: 45,
        opacity: { light: 0.62, dark: 0.62 },
        density: (s) => (x, y) => {
          const d = s.dataAt(x, y);
          return clamp(s.ambient(x, y) * 0.8 + (d > 0 ? 0.12 + 0.3 * d : 0), 0, 1);
        },
      },
      {
        name: "blue",
        light: "oklch(0.55 0.19 265)",
        dark: "oklch(0.62 0.18 265)",
        angle: 75,
        opacity: { light: 0.45, dark: 0.55 },
        density: (s) => (x, y) => {
          const d = s.dataAt(x, y);
          if (d < 0) return s.ambient(x, y) * 0.2;
          return clamp(0.1 + 0.86 * d, 0, 1);
        },
      },
    ],
  },
};

function useDays() {
  const [days, setDays] = useState<ContributionDay[]>(contributionSnapshot);
  const [source, setSource] = useState<"snapshot" | "live">("snapshot");

  useEffect(() => {
    let active = true;
    fetch("/api/contributions", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { days?: ContributionDay[] }) => {
        if (!active || !Array.isArray(data.days) || data.days.length < 300) return;
        setDays(data.days);
        setSource("live");
      })
      .catch(() => {
        /* the snapshot stays on screen */
      });
    return () => {
      active = false;
    };
  }, []);

  return { days, source };
}

function summarise(days: ContributionDay[]) {
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const best = days.reduce((m, day) => Math.max(m, day.count), 0);
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      streak += 1;
      continue;
    }
    // GitHub has not counted today yet; only a gap before today ends the run.
    if (i === days.length - 1) continue;
    break;
  }
  return { total, best, streak };
}

/* One screen: a lattice rotated about the card centre. */
function screenDots(w: number, h: number, angleDeg: number, density: (x: number, y: number) => number) {
  const dots: Dot[] = [];
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const cx = w / 2;
  const cy = h / 2;
  const reach = Math.ceil(Math.hypot(w, h) / 2 / PITCH) + 1;
  for (let gy = -reach; gy <= reach; gy += 1) {
    for (let gx = -reach; gx <= reach; gx += 1) {
      const px = gx * PITCH;
      const py = gy * PITCH;
      const x = cx + px * cos - py * sin;
      const y = cy + px * sin + py * cos;
      if (x < -PITCH || x > w + PITCH || y < -PITCH || y > h + PITCH) continue;
      const d = density(x, y);
      if (d <= 0.03) continue;
      dots.push({ x, y, r: clamp(PITCH * (0.1 + 0.46 * d), 0.5, PITCH * 0.76) });
    }
  }
  return dots;
}

function Heatmap({
  cells,
  cols,
  total,
  cellPx,
}: {
  cells: Cell[];
  cols: number;
  total: number;
  cellPx: number;
}) {
  return (
    <svg
      role="img"
      aria-label={`${total.toLocaleString("en-GB")} contributions over the last twelve months, one square per day`}
      viewBox={`0 0 ${cols} 7`}
      width={cols * cellPx}
      height={7 * cellPx}
      className="block"
    >
      <g className="text-foreground" fill="currentColor">
        {cells.map((cell, i) => (
          <rect
            key={i}
            x={cell.x + GAP / 2}
            y={cell.y + GAP / 2}
            width={1 - GAP}
            height={1 - GAP}
            rx={0.14}
            opacity={STEP_OPACITY[cell.step]}
          />
        ))}
      </g>
    </svg>
  );
}

export function ContributionCard() {
  const { days, source } = useDays();
  const { total, best, streak } = useMemo(() => summarise(days), [days]);
  const card = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLDivElement | null>(null);
  const [variant, setVariant] = useState<"A" | "B">("A");
  const [box, setBox] = useState<{ w: number; h: number; graph: Rect | null }>({
    w: 0,
    h: 0,
    graph: null,
  });

  /* ?ink=b opens straight into that ink set, so both can be captured without
     touching the toggle. */
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("ink");
    if (asked === "b" || asked === "B") setVariant("B");
  }, []);

  const grid = useMemo(() => {
    if (days.length === 0) return { cols: 1, cells: [] as Cell[] };
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const start = Math.floor(Date.parse(`${first}T00:00:00Z`) / 86_400_000) - firstWeekday;
    const cells = days.map((day) => {
      const index = Math.floor(Date.parse(`${day.date}T00:00:00Z`) / 86_400_000) - start;
      return {
        x: Math.floor(index / 7),
        y: index % 7,
        step: stepFor(day.count),
        count: day.count,
      };
    });
    const cols = Math.max(...cells.map((c) => c.x)) + 1;
    return { cols, cells };
  }, [days]);

  /* Cell pitch is whatever the column can carry, so the graph spans the full
     width of its half and its height follows from seven rows of it. */
  useEffect(() => {
    const node = card.current;
    if (!node) return;
    const measure = () => {
      const base = node.getBoundingClientRect();
      const g = field.current?.getBoundingClientRect();
      setBox({
        w: node.clientWidth,
        h: node.clientHeight,
        graph:
          g && g.width > 0
            ? { x: g.left - base.left, y: g.top - base.top, w: g.width, h: g.height }
            : null,
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (field.current) observer.observe(field.current);
    return () => observer.disconnect();
  }, [grid.cols]);

  const cellPx = box.graph && grid.cols > 0 ? box.graph.w / grid.cols : 0;

  /* Density: the graph region is driven by the day counts, everything else by a
     soft falloff, so the card has a light side (the type) and a dark side (the
     graph) instead of a uniform wash. */
  const screens = useMemo(() => {
    const { w, h, graph } = box;
    if (w < 10 || h < 10) return [] as { ink: Ink; dots: Dot[] }[];
    const peak = Math.max(1, best);
    const lookup = new Map<number, number>();
    for (const cell of grid.cells) lookup.set(cell.y * grid.cols + cell.x, cell.count);

    const sampler: Sampler = {
      w,
      h,
      graph,
      cols: grid.cols,
      dataAt: (x, y) => {
        if (!graph) return -1;
        if (x < graph.x || x > graph.x + graph.w || y < graph.y || y > graph.y + graph.h) return -1;
        const col = clamp(Math.floor(((x - graph.x) / graph.w) * grid.cols), 0, grid.cols - 1);
        const row = clamp(Math.floor(((y - graph.y) / graph.h) * 7), 0, 6);
        const count = lookup.get(row * grid.cols + col) ?? 0;
        return Math.sqrt(count / peak);
      },
      ambient: (x, y) => {
        const edge = graph ? graph.x : w * 0.55;
        const t = clamp(x / Math.max(1, edge), 0, 1); // 0 at the left edge, 1 at the graph
        const vert = 0.84 + 0.3 * (y / h); // slightly heavier along the bottom
        return clamp((0.4 - 0.28 * t) * vert, 0, 1);
      },
    };

    return VARIANTS[variant].inks.map((ink) => ({
      ink,
      dots: screenDots(w, h, ink.angle, ink.density(sampler)),
    }));
  }, [box, grid.cells, grid.cols, best, variant]);

  const joinFade = {
    maskImage: "linear-gradient(to right, transparent 0%, black 12%)",
    WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 12%)",
  } as const;

  return (
    <section className="border-t border-dashed pt-6">
      <h2 className="section-heading mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="whitespace-nowrap">Contribution</span>
        <span className="font-mono text-[10px] font-normal uppercase tracking-widest text-muted-foreground sm:text-right">
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </span>
      </h2>

      <div
        ref={card}
        data-field-source={source}
        className="relative mb-4 overflow-hidden border border-dashed bg-muted/25"
      >
        {/* the card's own surface: one screen per ink, overprinted */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox={`0 0 ${Math.max(1, box.w)} ${Math.max(1, box.h)}`}
          preserveAspectRatio="none"
        >
          {screens.map(({ ink, dots }) => (
            <g
              key={ink.name}
              className="fill-[color:var(--ink)] opacity-[var(--ink-o)] [mix-blend-mode:multiply] dark:fill-[color:var(--ink-dark)] dark:opacity-[var(--ink-o-dark)] dark:[mix-blend-mode:screen]"
              style={
                {
                  "--ink": ink.light,
                  "--ink-dark": ink.dark,
                  "--ink-o": ink.opacity.light,
                  "--ink-o-dark": ink.opacity.dark,
                } as React.CSSProperties
              }
            >
              {dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={d.r} />
              ))}
            </g>
          ))}
        </svg>

        {/* the paper the type needs, feathered so it is not a knocked-out panel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[52%] bg-[radial-gradient(ellipse_at_28%_50%,var(--background)_0%,transparent_76%)] opacity-90"
        />

        <div className="relative z-10 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-stretch gap-3 sm:gap-6">
            {/* type, sitting in the light end of the field */}
            <div className="flex w-[42%] shrink-0 items-end gap-1.5 sm:w-[34%] sm:gap-5">
              <p className="font-serif text-[32px] leading-[0.78] tabular-nums sm:text-[46px]">{streak}</p>
              <div className="pb-[2px]">
                <p className="font-serif text-[10px] leading-none sm:text-[13px]">days in a row</p>
                <p className="mt-1 font-mono text-[6px] uppercase leading-relaxed tracking-wider text-foreground/75 sm:mt-1.5 sm:text-[8px] sm:tracking-widest">
                  {total.toLocaleString("en-GB")} contributions
                  <br />
                  best day {best} · since 18 Dec 2025
                </p>
              </div>
            </div>

            {/* the graph, its cells holding their own against the screen */}
            <div ref={field} className="min-w-0 flex-1 self-center" style={joinFade}>
              {cellPx > 0 ? (
                <Heatmap cells={grid.cells} cols={grid.cols} total={total} cellPx={cellPx} />
              ) : null}
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3 px-4 pb-3 sm:px-6 sm:pb-4">
          <p className="font-mono text-[7px] uppercase tracking-widest text-muted-foreground sm:text-[9px]">
            <span className="sm:hidden">One cell per day</span>
            <span className="hidden sm:inline">One cell per day · the screen carries the count</span>
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Ink set">
            {(["A", "B"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setVariant(key)}
                aria-pressed={variant === key}
                className={`border border-dashed px-2 py-[2px] font-mono text-[8px] uppercase tracking-widest transition-colors sm:text-[9px] ${
                  variant === key
                    ? "border-foreground/60 text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                title={VARIANTS[key].note}
              >
                <span className="hidden sm:inline">Ink </span>
                {VARIANTS[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
