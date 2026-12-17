"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

const CELL = 20;
const PAD = 10;
const R_EMPTY = 1.5;
const R_MIN = 2.2;
const R_MAX = 6;

function dayIndex(date: string) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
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
      setNarrow(entry.contentRect.width < 600);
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

  const field = useMemo(() => {
    if (days.length === 0) {
      return { perBlock: 0, blocks: [] as { start: number; width: number; items: { cx: number; cy: number; r: number; empty: boolean; run: number }[] }[] };
    }
    const first = days[0].date;
    const firstWeekday = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7; // Mon = 0
    const startIndex = dayIndex(first) - firstWeekday;
    const runStart = days.length - streak;

    const items = days.map((day, i) => {
      const index = dayIndex(day.date) - startIndex;
      const col = Math.floor(index / 7);
      const row = index % 7;
      const empty = day.count === 0;
      const r = empty ? R_EMPTY : R_MIN + (R_MAX - R_MIN) * Math.sqrt(day.count / max);
      return {
        col,
        cx: col * CELL + CELL / 2 + PAD,
        cy: row * CELL + CELL / 2 + PAD,
        r,
        empty,
        run: streak > 1 && i >= runStart ? i - runStart : -1,
      };
    });

    const columns = Math.max(...items.map((d) => d.col)) + 1;
    // The column is narrow even on desktop, so fold on the container's width.
    const perBlock = narrow ? Math.ceil(columns / 2) : columns;
    const blocks = [];
    for (let start = 0; start < columns; start += perBlock) {
      const width = Math.min(perBlock, columns - start) * CELL + PAD * 2;
      blocks.push({
        start,
        width,
        items: items
          .filter((d) => d.col >= start && d.col < start + perBlock)
          .map((d) => ({ cx: d.cx - start * CELL, cy: d.cy, r: d.r, empty: d.empty, run: d.run })),
      });
    }
    return { perBlock, blocks, lastRun: streak > 1 ? streak - 1 : -1 };
  }, [days, max, narrow, streak]);

  const { blocks, lastRun } = field;

  return (
    <section ref={section} className="border-t border-dashed pt-6">
      <h2 className="section-heading mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="whitespace-nowrap">Contribution field</span>
        <span className="font-mono text-[10px] font-normal uppercase tracking-widest text-muted-foreground sm:text-right">
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </span>
      </h2>

      <div ref={holder} data-field-source={source} className="mx-6 mb-4 space-y-4">
        {blocks.map((block) => (
          <svg
            key={block.start}
            role="img"
            aria-label={`${total} contributions over the last twelve months, current streak ${streak} days`}
            viewBox={`0 0 ${block.width} ${7 * CELL + PAD * 2}`}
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
            {block.items.map((dot, i) =>
              dot.run < 0 ? null : (
                <circle
                  key={`ring-${i}`}
                  cx={dot.cx}
                  cy={dot.cy}
                  r={dot.run === lastRun ? dot.r + 3.4 : dot.r + 2.3}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  className={`text-primary ${dot.run === lastRun ? "cf-bead cf-bead-tip" : "cf-bead"}`}
                  data-run={inView ? "true" : "false"}
                  style={{ animationDelay: `${Math.min(dot.run, 26) * 22}ms` }}
                />
              ),
            )}
          </svg>
        ))}
      </div>

      <p className="mx-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        Last twelve months · one dot per day · size is that day&rsquo;s count
      </p>
    </section>
  );
}
