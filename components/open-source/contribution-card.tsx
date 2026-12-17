"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

const CELL = 10; // grid units per day
const GAP = 2; // paper between cells, so it reads as GitHub's graph
const PHONE_CELL = 11; // px per week on the phone rail, so cells stay square

/* GitHub's ramp in the site's ink: the empty step plus four steps above zero. */
const STEP_OPACITY = [0.13, 0.28, 0.42, 0.56, 0.72];

function stepFor(count: number) {
  if (count <= 0) return 0;
  if (count < 5) return 1;
  if (count < 15) return 2;
  if (count < 50) return 3;
  return 4;
}

type Cell = { x: number; y: number; step: number; count: number; dot: number };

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

/* The graph as GitHub draws it, with a halftone screen of the same counts laid
   over it: the cells carry the count as a step of ink, the dots carry it as
   area. One screen, one surface, no second graphic. */
function Heatmap({
  cells,
  cols,
  total,
  pixelCell,
  className,
}: {
  cells: Cell[];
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
      aria-label={`${total.toLocaleString("en-GB")} contributions over the last twelve months, one square per day, printed through a halftone screen`}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={pixelCell ? { width: cols * pixelCell, height: 7 * pixelCell } : undefined}
    >
      <g>
        {cells.map((cell, i) => (
          <rect
            key={`c${i}`}
            x={cell.x + GAP / 2}
            y={cell.y + GAP / 2}
            width={CELL - GAP}
            height={CELL - GAP}
            rx={1.5}
            fill="currentColor"
            opacity={STEP_OPACITY[cell.step]}
            className="text-foreground"
          />
        ))}
      </g>
      <g className="text-primary">
        {cells.map((cell, i) =>
          cell.count > 0 ? (
            <g key={`d${i}`} opacity={0.42} fill="currentColor">
              <circle cx={cell.x + CELL / 2 - cell.dot} cy={cell.y + CELL / 2} r={cell.dot} />
              <circle cx={cell.x + CELL / 2 + cell.dot} cy={cell.y + CELL / 2} r={cell.dot} />
              <circle cx={cell.x + CELL / 2} cy={cell.y + CELL / 2 - cell.dot} r={cell.dot} />
              <circle cx={cell.x + CELL / 2} cy={cell.y + CELL / 2 + cell.dot} r={cell.dot} />
            </g>
          ) : null,
        )}
      </g>
    </svg>
  );
}

export function ContributionCard() {
  const { days, source } = useDays();
  const { total, best, streak } = useMemo(() => summarise(days), [days]);
  const rail = useRef<HTMLDivElement | null>(null);

  const grid = useMemo(() => {
    if (days.length === 0) return { cols: 1, cells: [] as Cell[] };
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const start = Math.floor(Date.parse(`${first}T00:00:00Z`) / 86_400_000) - firstWeekday;
    const peak = Math.max(1, best);
    const cells = days.map((day) => {
      const index = Math.floor(Date.parse(`${day.date}T00:00:00Z`) / 86_400_000) - start;
      return {
        x: Math.floor(index / 7) * CELL,
        y: (index % 7) * CELL,
        step: stepFor(day.count),
        count: day.count,
        dot: day.count > 0 ? 1 + 3.2 * Math.sqrt(day.count / peak) : 0,
      };
    });
    const cols = Math.max(...cells.map((c) => c.x)) / CELL + 1;
    return { cols, cells };
  }, [days, best]);

  useEffect(() => {
    const node = rail.current;
    if (node) node.scrollLeft = node.scrollWidth;
  }, [days]);

  // The join is a fade of the printed layers themselves, not a painted band.
  const joinFade = {
    maskImage:
      "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 11%, black 24%)",
    WebkitMaskImage:
      "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 11%, black 24%)",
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
        data-field-source={source}
        className="relative mb-4 overflow-hidden border border-dashed bg-muted/25"
      >
        <div className="relative z-10 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            {/* type half, clean paper */}
            <div className="flex items-end gap-5 sm:w-[34%] sm:shrink-0 sm:gap-6">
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

            {/* graph half, printed through a screen, fading into the type side */}
            <div className="hidden min-w-0 flex-1 sm:block" style={joinFade}>
              <Heatmap cells={grid.cells} cols={grid.cols} total={total} className="block h-auto w-full" />
            </div>
          </div>

          <div ref={rail} className="overflow-x-auto sm:hidden">
            <Heatmap
              cells={grid.cells}
              cols={grid.cols}
              total={total}
              pixelCell={PHONE_CELL}
              className="block"
            />
          </div>
        </div>

        <p className="relative z-10 px-5 pb-4 font-mono text-[9px] uppercase tracking-widest text-muted-foreground/60 sm:px-6">
          One cell per day · the dots carry that day&rsquo;s count
        </p>
      </div>
    </section>
  );
}
