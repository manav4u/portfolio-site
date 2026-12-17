"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

const CELL = 20;
const R_EMPTY = 1.5;
const R_MIN = 2.2;
const R_MAX = 6;

function dayIndex(date: string) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
}

/** One thread through the running streak: down a column, then sagging under the
 *  field to pick up the next column at its top, the way a stitch crosses over. */
function threadPath(points: { cx: number; cy: number; col: number }[], sag: number) {
  if (points.length < 2) return "";
  let d = `M ${points[0].cx} ${points[0].cy}`;
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1];
    const to = points[i];
    if (from.col === to.col) {
      d += ` L ${to.cx} ${to.cy}`;
    } else {
      d += ` C ${from.cx} ${sag}, ${to.cx} ${sag}, ${to.cx} ${to.cy}`;
    }
  }
  return d;
}

function stats(days: ContributionDay[]) {
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const max = days.reduce((m, day) => Math.max(m, day.count), 0) || 1;

  let streak = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const count = days[i].count;
    if (count > 0) {
      streak += 1;
      continue;
    }
    // GitHub has not counted today yet; only a gap before today ends the run.
    if (i === days.length - 1) continue;
    break;
  }

  return { total, max, streak };
}

export function ContributionField() {
  const [days, setDays] = useState<ContributionDay[]>(contributionSnapshot);
  const [source, setSource] = useState<"snapshot" | "live">("snapshot");
  const [narrow, setNarrow] = useState(false);
  const [inView, setInView] = useState(false);
  const section = useRef<HTMLElement | null>(null);
  const holder = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = holder.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < 620);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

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

  const { total, max, streak } = useMemo(() => stats(days), [days]);

  const run = useMemo(() => {
    if (streak < 2 || days.length === 0) return null;
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const startIndex = dayIndex(first) - firstWeekday;
    return days.slice(-streak).map((day) => {
      const index = dayIndex(day.date) - startIndex;
      return { col: Math.floor(index / 7), cx: Math.floor(index / 7) * CELL + CELL / 2, cy: (index % 7) * CELL + CELL / 2 };
    });
  }, [days, streak]);

  const field = useMemo(() => {
    if (days.length === 0) {
      return {
        columns: 0,
        perBlock: 0,
        blocks: [] as { start: number; width: number; items: { cx: number; cy: number; r: number; empty: boolean }[] }[],
      };
    }
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const startIndex = dayIndex(first) - firstWeekday;

    const items = days.map((day) => {
      const index = dayIndex(day.date) - startIndex;
      const col = Math.floor(index / 7);
      const row = index % 7;
      const empty = day.count === 0;
      const r = empty ? R_EMPTY : R_MIN + (R_MAX - R_MIN) * Math.sqrt(day.count / max);
      return { col, cx: col * CELL + CELL / 2, cy: row * CELL + CELL / 2, r, empty };
    });

    const columns = Math.max(...items.map((d) => d.col)) + 1;
    // On a phone one 53-week row would be a thin ribbon, so the year folds in two.
    const perBlock = narrow ? Math.ceil(columns / 2) : columns;
    const blocks = [];
    for (let start = 0; start < columns; start += perBlock) {
      const width = Math.min(perBlock, columns - start) * CELL;
      blocks.push({
        start,
        width,
        items: items
          .filter((d) => d.col >= start && d.col < start + perBlock)
          .map((d) => ({ cx: d.cx - start * CELL, cy: d.cy, r: d.r, empty: d.empty })),
      });
    }
    return { columns, blocks, perBlock };
  }, [days, max, narrow]);

  const { blocks, perBlock } = field;

  return (
    <section ref={section} className="border-t border-dashed pb-8 pt-6">
      <div className="mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <h2 className="section-heading">Contribution field</h2>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </p>
      </div>

      <div ref={holder} data-field-source={source} className="mt-4 space-y-4">
        {blocks.map((block) => {
          const blockRun = (run ?? [])
            .filter((point) => point.col >= block.start && point.col < block.start + perBlock)
            .map((point) => ({ cx: point.cx - block.start * CELL, cy: point.cy, col: point.col }));
          const sag = 7 * CELL + 7;
          const thread = threadPath(blockRun, sag);
          return (
            <svg
              key={block.start}
              role="img"
              aria-label={`${total} contributions over the last twelve months, current streak ${streak} days`}
              viewBox={`0 0 ${block.width} ${7 * CELL + 14}`}
              className="block h-auto w-full"
            >
              {block.items.map((dot, i) => (
                <circle
                  key={i}
                  cx={dot.cx}
                  cy={dot.cy}
                  r={dot.r}
                  fill="currentColor"
                  className={dot.empty ? "text-border" : "text-muted-foreground"}
                />
              ))}
              <g className="text-primary" fill="none" stroke="currentColor">
                {thread && (
                  <path
                    d={thread}
                    pathLength={1}
                    className="cf-thread"
                    data-run={inView ? "true" : "false"}
                    strokeWidth={1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    opacity={0.75}
                  />
                )}
                {blockRun.length > 0 && (
                  <circle
                    cx={blockRun[0].cx}
                    cy={blockRun[0].cy}
                    r={2.1}
                    fill="currentColor"
                    stroke="none"
                    opacity={0.9}
                  />
                )}
                {blockRun.length > 1 && (
                  <circle
                    cx={blockRun[blockRun.length - 1].cx}
                    cy={blockRun[blockRun.length - 1].cy}
                    r={5.2}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1}
                    vectorEffect="non-scaling-stroke"
                    opacity={0.9}
                  />
                )}
              </g>
            </svg>
          );
        })}
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        Last twelve months · one dot per day · size is that day&rsquo;s count
      </p>
    </section>
  );
}
