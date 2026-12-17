"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

const CELL = 10; // grid units per day
const R_MAX = 4.4;
const PHONE_CELL = 15; // px per day on the phone rail, so the dots stay dots

type Dot = { cx: number; cy: number; r: number; empty: boolean; today: boolean };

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

/* Each day is a halftone cell: four dots on a 45-degree screen whose combined
   area is that day's count. Empty days keep four specks, so the screen never
   breaks down into blank paper. */
function Screen({
  dots,
  cols,
  total,
  pixelCell,
  className,
}: {
  dots: Dot[];
  cols: number;
  total: number;
  pixelCell?: number;
  className?: string;
}) {
  const width = cols * CELL;
  const height = 7 * CELL;
  return (
    <svg
      role="img"
      aria-label={`${total} contributions over the last twelve months as a halftone calendar, one cell per day`}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={pixelCell ? { width: cols * pixelCell, height: 7 * pixelCell } : undefined}
    >
      {dots.map((dot, i) => {
        const sub = dot.empty ? 0.52 : Math.min(dot.r / 2, 2.05);
        const reach = dot.empty ? 0.62 : Math.min(dot.r * 0.55, 1.9);
        const opacity = dot.empty ? 0.34 : 0.92;
        const tone = dot.today ? "text-primary" : "text-foreground/75";
        return (
          <g key={i} fill="currentColor" opacity={opacity} className={tone}>
            <circle cx={dot.cx - reach} cy={dot.cy} r={sub} />
            <circle cx={dot.cx + reach} cy={dot.cy} r={sub} />
            <circle cx={dot.cx} cy={dot.cy - reach} r={sub} />
            <circle cx={dot.cx} cy={dot.cy + reach} r={sub} />
          </g>
        );
      })}
    </svg>
  );
}

export function ContributionCard() {
  const { days, source } = useDays();
  const { total, best, streak } = useMemo(() => summarise(days), [days]);
  const rail = useRef<HTMLDivElement | null>(null);

  const grid = useMemo(() => {
    if (days.length === 0) return { cols: 1, dots: [] as Dot[] };
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const start = Math.floor(Date.parse(`${first}T00:00:00Z`) / 86_400_000) - firstWeekday;
    const dots = days.map((day, i) => {
      const index = Math.floor(Date.parse(`${day.date}T00:00:00Z`) / 86_400_000) - start;
      const col = Math.floor(index / 7);
      const row = index % 7;
      const empty = day.count === 0;
      const r = empty ? 0.6 : 0.9 + (R_MAX - 0.9) * Math.sqrt(day.count / (best || 1));
      return {
        cx: col * CELL + CELL / 2,
        cy: row * CELL + CELL / 2,
        r,
        empty,
        today: i === days.length - 1,
      };
    });
    const cols = Math.max(...dots.map((d) => d.cx)) / CELL + 1;
    return { cols, dots };
  }, [days, best]);

  useEffect(() => {
    const node = rail.current;
    if (node) node.scrollLeft = node.scrollWidth;
  }, [days]);

  return (
    <section className="border-t border-dashed pt-6">
      <h2 className="section-heading mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="whitespace-nowrap">Contribution</span>
        <span className="font-mono text-[10px] font-normal uppercase tracking-widest text-muted-foreground sm:text-right">
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </span>
      </h2>

      <div
        data-field-source={source}
        className="relative mx-6 mb-4 overflow-hidden border border-dashed bg-muted/25"
      >
        {/* the print runs the full card; the type sits inside it */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden items-center sm:flex">
          <Screen dots={grid.dots} cols={grid.cols} total={total} className="block w-full" />
        </div>

        {/* a soft paper halo under the words only, so the screen still runs around and under them */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-[5] hidden w-[46%] sm:block"
          style={{
            background:
              "radial-gradient(72% 126% at 7% 56%, var(--background) 0%, var(--background) 36%, color-mix(in oklab, var(--background) 74%, transparent) 58%, transparent 80%)",
          }}
        />

        <div className="relative z-10 flex flex-col gap-5 p-5 sm:min-h-[150px] sm:justify-center sm:p-6">
          <div className="flex items-end gap-5 sm:gap-6">
            <p className="font-serif text-[72px] leading-[0.78] tabular-nums sm:text-[86px]">{streak}</p>
            <div className="pb-1">
              <p className="font-serif text-[18px] leading-none sm:text-[19px]">days in a row</p>
              <p className="mt-2 font-mono text-[9px] uppercase leading-relaxed tracking-widest text-foreground/60">
                {total.toLocaleString("en-GB")} contributions
                <br />
                best day {best} · since 18 Dec 2025
              </p>
            </div>
          </div>

          <div ref={rail} className="overflow-x-auto sm:hidden">
            <Screen
              dots={grid.dots}
              cols={grid.cols}
              total={total}
              pixelCell={PHONE_CELL}
              className="block"
            />
          </div>
        </div>

        <div aria-hidden className="cf-grain pointer-events-none absolute inset-0 z-20" />

        <p className="relative z-10 px-5 pb-4 font-mono text-[9px] uppercase tracking-widest text-muted-foreground/60 sm:px-6">
          One cell per day · four dots carry that day&rsquo;s count
        </p>
      </div>
    </section>
  );
}
