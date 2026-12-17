"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { openSourceConfig, openSourceContributions } from "@/config/open-source";

export type FeedItem = {
  id: string;
  repo: string;
  repoUrl: string;
  title: string;
  url: string;
  number: number;
  date: string;
  summary: string;
};

type LiveItem = {
  repo: string;
  number: number;
  title: string;
  url: string;
  date: string;
  body: string;
};

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** The committed snapshot: what the page renders before, and if, the live call fails. */
export const snapshotItems: FeedItem[] = openSourceContributions.map((c) => ({
  id: c.id,
  repo: c.repo,
  repoUrl: c.repoUrl,
  title: c.title,
  url: c.url,
  number: c.number,
  date: c.date,
  summary: c.summary,
}));

const curatedByKey = new Map(
  openSourceContributions.map((c) => [`${c.repo}#${c.number}`, c]),
);

function cleanTitle(title: string) {
  return title
    .replace(/^[^\w(\[]+\s*/, "")
    .replace(/^(fix|feat|refactor|test|chore|docs|perf|style|build|ci)(\([^)]*\))?:\s*/i, "")
    .trim();
}

/** For a merge that has no hand-written summary yet, use the PR's own words. */
function summaryFromBody(body: string, fallback: string) {
  const lines = body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !/^(#|```|\||- \[|\* \[)/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, "").replace(/[*_`]/g, "").trim())
    .filter((line) => line.length > 24 && !/^(fixes|closes|refs|resolves)\b/i.test(line) && !line.endsWith(":"));

  const first = lines[0] ?? "";
  if (!first) return fallback;
  const sentence = first.split(/(?<=[.!?])\s/)[0] ?? first;
  return sentence.length > 200 ? `${sentence.slice(0, 197).trimEnd()}…` : sentence;
}

function merge(snapshot: FeedItem[], live: LiveItem[]): FeedItem[] {
  const seen = new Set<string>();
  const fromLive: FeedItem[] = live.map((item) => {
    const key = `${item.repo}#${item.number}`;
    seen.add(key);
    const curated = curatedByKey.get(key);
    if (curated) {
      // Known merges keep the title and summary written for them.
      return {
        id: curated.id,
        repo: curated.repo,
        repoUrl: curated.repoUrl,
        title: curated.title,
        url: curated.url,
        number: curated.number,
        date: curated.date,
        summary: curated.summary,
      };
    }
    return {
      id: `${item.repo}-${item.number}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      repo: item.repo,
      repoUrl: `https://github.com/${item.repo}`,
      title: cleanTitle(item.title) || item.title,
      url: item.url,
      number: item.number,
      date: item.date,
      summary: summaryFromBody(item.body, item.title),
    };
  });
  // Anything the API has not indexed yet keeps its snapshot row, so the feed never shrinks.
  const kept = snapshot.filter((item) => !seen.has(`${item.repo}#${item.number}`));
  return [...fromLive, ...kept].sort((a, b) => b.date.localeCompare(a.date));
}

export function useOpenSourceFeed(initial: FeedItem[]) {
  const [items, setItems] = useState(initial);
  const [source, setSource] = useState<"snapshot" | "live">("snapshot");

  useEffect(() => {
    let active = true;
    fetch("/api/open-source", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { items?: LiveItem[] }) => {
        if (!active || !Array.isArray(data.items) || data.items.length === 0) return;
        setItems(merge(snapshotItems, data.items));
        setSource("live");
      })
      .catch(() => {
        /* keep the snapshot on screen */
      });
    return () => {
      active = false;
    };
  }, []);

  return { items, source };
}

export function FeedList() {
  const { items, source } = useOpenSourceFeed(snapshotItems);

  const projects = [...items.reduce((acc, item) => {
    const entry = acc.get(item.repo) ?? { repoUrl: item.repoUrl, count: 0 };
    entry.count += 1;
    acc.set(item.repo, entry);
    return acc;
  }, new Map<string, { repoUrl: string; count: number }>())].sort(
    (a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]),
  );

  return (
    <>
      <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
        Merged contributions · {items.length} across {projects.length} projects
      </p>
      <h1 className="mt-2 font-serif text-4xl italic leading-none tracking-tight">
        {openSourceConfig.title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {openSourceConfig.intro}
      </p>

      <ul className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        {projects.map(([repo, { repoUrl, count }]) => (
          <li key={repo}>
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-baseline gap-1.5 rounded-sm border border-dashed px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-muted-foreground/80 transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20"
            >
              <span>{repo.split("/")[1]}</span>
              <span className="text-foreground/50">{count}</span>
            </a>
          </li>
        ))}
      </ul>

      <ul data-feed-source={source} className="mt-8 divide-y divide-dashed border-y border-dashed">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex min-h-16 items-start gap-4 px-2 py-4 outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:ring-1 focus-visible:ring-foreground/20"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://avatars.githubusercontent.com/${item.repo.split("/")[0]}?s=64`}
                alt=""
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                className="mt-0.5 size-8 shrink-0 rounded-md border border-border/80 bg-white p-0.5 transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium tracking-tight transition-colors group-hover:text-primary">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {item.summary}
                </span>
                <span className="mt-1.5 block font-mono text-[10px] tracking-wider text-muted-foreground/70">
                  {item.repo} #{item.number} ·{" "}
                  <time dateTime={item.date}>{formatter.format(new Date(item.date))}</time>
                </span>
              </span>
              <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-foreground/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
