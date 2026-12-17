import { Footer } from "@/components/landing/footer";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { openSourceConfig, openSourceContributions } from "@/config/open-source";
import { siteConfig } from "@/config/site";
import type { Metadata } from "next";

const PAGE_URL = `${siteConfig.meta.url}/open-source`;
const DESCRIPTION =
  "Every pull request Manav Karhale has had merged into an open-source project he doesn't own, newest first.";

export const metadata: Metadata = {
  title: "Open source",
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
};

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export default function OpenSourcePage() {
  const merged = openSourceContributions.filter((c) => c.status === "merged").length;
  const ordered = [...openSourceContributions].sort((a, b) => {
    if (a.status !== b.status) return a.status === "merged" ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
  const projects = [...openSourceContributions.reduce((acc, c) => {
    const entry = acc.get(c.repo) ?? { repoUrl: c.repoUrl, count: 0 };
    entry.count += 1;
    acc.set(c.repo, entry);
    return acc;
  }, new Map<string, { repoUrl: string; count: number }>())].sort(
    (a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]),
  );

  return (
    <>
      <main className="mx-auto w-full max-w-[var(--frame-max-w)] px-6 pb-16 pt-24">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Merged contributions · {merged} across {projects.length} projects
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

        <ul className="mt-8 divide-y divide-dashed border-y border-dashed">
          {ordered.map((item) => (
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
                {item.status !== "merged" && (
                  <span className="mt-0.5 w-14 shrink-0 rounded-sm bg-blue-500/10 px-1.5 py-0.5 text-center font-mono text-[10px] text-blue-600 dark:text-blue-400">
                    {item.status}
                  </span>
                )}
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
      </main>
      <Footer />
    </>
  );
}
