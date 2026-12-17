"use client";

import { useEffect, useMemo, useState } from "react";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

const CELL = 20;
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

  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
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
    if (days.length === 0) return { columns: 0, blocks: [] as { start: number; width: number; items: { cx: number; cy: number; r: number; empty: boolean }[] }[] };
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
    return { columns, blocks };
  }, [days, max, narrow]);

  return (
    <section className="mb-12 border-b border-dashed pb-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <h2 className="font-serif text-2xl italic leading-none tracking-tight">Contribution field</h2>
        <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </p>
      </div>

      <div data-field-source={source} className="mt-6 space-y-4">
        {field.blocks.map((block) => (
          <svg
            key={block.start}
            role="img"
            aria-label={`${total} contributions over the last twelve months, current streak ${streak} days`}
            viewBox={`0 0 ${block.width} ${7 * CELL}`}
            className="block h-auto w-full text-foreground"
          >
            {block.items.map((dot, i) => (
              <circle
                key={i}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill="currentColor"
                opacity={dot.empty ? 0.14 : 0.82}
              />
            ))}
          </svg>
        ))}
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        Last twelve months · one dot per day · size is that day&rsquo;s count
      </p>
    </section>
  );
}
