"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { contributionSnapshot, type ContributionDay } from "@/config/contributions";

type Variant = "ledger" | "spine" | "type";

const VARIANTS: { id: Variant; label: string }[] = [
  { id: "ledger", label: "Ledger" },
  { id: "spine", label: "Spine" },
  { id: "type", label: "Type" },
];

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

function Meta({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] font-normal uppercase tracking-widest text-muted-foreground sm:text-right">
      {children}
    </span>
  );
}

function Heading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <h2 className="section-heading mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <span className="whitespace-nowrap">{title}</span>
      {children}
    </h2>
  );
}

/* 1. Month ledger: twelve rows, a rule under each month whose length is that
   month's count, the number set in mono at the right. */
function Ledger({ days }: { days: ContributionDay[] }) {
  const { total, streak } = useMemo(() => summarise(days), [days]);
  const months = useMemo(() => {
    const buckets = new Map<string, number>();
    for (const day of days) {
      const key = day.date.slice(0, 7);
      buckets.set(key, (buckets.get(key) ?? 0) + day.count);
    }
    const keys = [...buckets.keys()].sort();
    // Twelve rows: this year's months, December included while it runs.
    const shown = keys.slice(-12);
    const peak = Math.max(...shown.map((key) => buckets.get(key) ?? 0), 1);
    return {
      rows: shown.map((key) => ({
        key,
        label: new Date(`${key}-01T00:00:00Z`).toLocaleString("en-GB", { month: "long", timeZone: "UTC" }),
        short: new Date(`${key}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" }).toUpperCase(),
        count: buckets.get(key) ?? 0,
        share: (buckets.get(key) ?? 0) / peak,
      })),
      sum: shown.reduce((sum, key) => sum + (buckets.get(key) ?? 0), 0),
    };
  }, [days]);

  return (
    <section className="border-t border-dashed pt-6">
      <Heading title="Contribution ledger">
        <Meta>
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </Meta>
      </Heading>

      <ol className="mx-6 mb-4">
        {months.rows.map((row) => (
          <li
            key={row.key}
            className="grid grid-cols-[5.5rem_1fr_2.5rem] items-baseline gap-x-4 pb-1.5 pt-2"
          >
            <span className="font-serif text-[15px] leading-none">{row.label}</span>
            <span className="relative block h-[5px] self-end border-b border-dashed border-border">
              <span
                className="absolute bottom-[-0.5px] left-0 block h-[2px] bg-primary/60"
                style={{ width: row.count === 0 ? "0%" : `${Math.max(row.share * 100, 1.5)}%` }}
              />
            </span>
            <span className="text-right font-mono text-[10px] tabular-nums text-muted-foreground">
              {row.count}
            </span>
          </li>
        ))}
      </ol>

      <p className="mx-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        {months.rows.length} months to date · {months.sum.toLocaleString("en-GB")} in these rows ·{" "}
        {total.toLocaleString("en-GB")} since 18 Dec 2025
      </p>
    </section>
  );
}

/* 2. One spine: every day of the year as a single tick in one narrow column,
   long where he worked, a hair where he did not. */
function Spine({ days }: { days: ContributionDay[] }) {
  const { total, streak, best } = useMemo(() => summarise(days), [days]);
  const height = days.length;
  const marks = useMemo(() => {
    const seen = new Set<string>();
    const out: { y: number; label: string }[] = [];
    days.forEach((day, i) => {
      const month = day.date.slice(0, 7);
      const label = new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" }).toUpperCase();
      if (!seen.has(month)) {
        seen.add(month);
        out.push({ y: i, label });
      }
    });
    return out.filter((_, i) => i % 3 === 0);
  }, [days]);

  return (
    <section className="border-t border-dashed pt-6">
      <Heading title="Contribution spine">
        <Meta>
          {total.toLocaleString("en-GB")} contributions · {streak}-day streak
        </Meta>
      </Heading>

      <div className="mx-6 mb-4 grid grid-cols-[2.25rem_1fr] items-stretch gap-3">
        <div className="relative" style={{ height }}>
          {marks.map((mark) => (
            <span
              key={mark.label + mark.y}
              className="absolute right-0 font-mono text-[9px] uppercase leading-none tracking-widest text-muted-foreground/50"
              style={{ top: mark.y }}
            >
              {mark.label}
            </span>
          ))}
        </div>

        <svg
          role="img"
          aria-label={`${total} contributions over the last twelve months, one tick per day`}
          viewBox={`0 0 1000 ${height}`}
          preserveAspectRatio="none"
          className="block w-full text-primary"
          style={{ height }}
        >
          {days.map((day, i) => {
            const weight = best === 0 ? 0 : day.count / best;
            const length = day.count === 0 ? 1.2 : 3 + 997 * Math.sqrt(weight);
            return (
              <line
                key={day.date}
                x1={0}
                x2={length}
                y1={i + 0.5}
                y2={i + 0.5}
                stroke="currentColor"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                opacity={day.count === 0 ? 0.09 : 0.3 + 0.7 * Math.sqrt(weight)}
              />
            );
          })}
        </svg>
      </div>

      <p className="mx-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        One tick per day · length is that day&rsquo;s count · {best} on the best day
      </p>
    </section>
  );
}

/* 3. Typographic: no chart at all. The run, set large, and one thin line of the
   year beside it. */
function Typographic({ days }: { days: ContributionDay[] }) {
  const { total, streak, best } = useMemo(() => summarise(days), [days]);
  return (
    <section className="border-t border-dashed pt-6">
      <Heading title="Contribution">
        <Meta>Last twelve months</Meta>
      </Heading>

      <div className="mx-6 mb-4 flex items-end gap-5 sm:gap-7">
        <p className="font-serif text-[76px] leading-[0.8] tabular-nums sm:text-[92px]">{streak}</p>
        <div className="border-l border-dashed pl-5 sm:pl-7">
          <p className="font-serif text-[19px] leading-none">days in a row</p>
          <p className="mt-2.5 font-mono text-[10px] uppercase leading-relaxed tracking-widest text-muted-foreground">
            {total.toLocaleString("en-GB")} contributions
            <br />
            12 months · best day {best}
          </p>
        </div>
      </div>

      <p className="mx-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
        Since 18 Dec 2025 · counted from his GitHub profile
      </p>
    </section>
  );
}

function Variants() {
  const params = useSearchParams();
  const requested = params.get("field");
  const variant: Variant =
    requested === "spine" || requested === "type" || requested === "ledger" ? requested : "ledger";
  const { days, source } = useDays();

  return (
    <div data-field-source={source} data-field-variant={variant}>
      {variant === "ledger" && <Ledger days={days} />}
      {variant === "spine" && <Spine days={days} />}
      {variant === "type" && <Typographic days={days} />}

      <nav
        aria-label="Preview variants"
        className="mx-6 mt-3 flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-muted-foreground/50"
      >
        <span>Preview</span>
        {VARIANTS.map((item, i) => (
          <span key={item.id} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            <a
              href={`?field=${item.id}#open-source`}
              className={item.id === variant ? "text-foreground" : "hover:text-foreground"}
            >
              {item.label}
            </a>
          </span>
        ))}
      </nav>
    </div>
  );
}

export function ContributionVariants() {
  return (
    <Suspense fallback={<Ledger days={contributionSnapshot} />}>
      <Variants />
    </Suspense>
  );
}
