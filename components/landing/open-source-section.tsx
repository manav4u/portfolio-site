import Link from "next/link";
import { ArrowUpRight } from "@/components/shared/site-icons";
import { openSourceConfig, openSourceContributions } from "@/config/open-source";

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export function OpenSourceSection() {
  const merged = openSourceContributions.filter((c) => c.status === "merged").length;
  const ordered = [...openSourceContributions].sort((a, b) => {
    if (a.status !== b.status) return a.status === "merged" ? -1 : 1;
    return b.date.localeCompare(a.date);
  });
  return (
    <section className="border-t border-dashed pt-6">
      <h2 className="section-heading mb-3 flex flex-col items-start gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="whitespace-nowrap">{openSourceConfig.title}</span>
        <Link
          href="/open-source"
          className="font-mono text-[10px] font-normal uppercase tracking-widest sm:text-right text-muted-foreground transition-colors hover:text-foreground"
        >
          Selected: {merged} merged, {openSourceContributions.length - merged} open · see page
        </Link>
      </h2>
      <ul className="mx-6 mb-6 divide-y divide-dashed border-y border-dashed">
        {ordered.map((item) => (
          <li key={item.id}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-start gap-3 px-2 py-3 outline-none transition-[background-color,transform] duration-200 hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-1 focus-visible:ring-foreground/20 active:bg-muted/70"
            >
              <span
                className={
                  item.status === "merged"
                    ? "mt-0.5 w-14 shrink-0 rounded-sm bg-emerald-500/10 px-1.5 py-0.5 text-center font-mono text-[10px] text-emerald-700 dark:text-emerald-400"
                    : "mt-0.5 w-14 shrink-0 rounded-sm bg-blue-500/10 px-1.5 py-0.5 text-center font-mono text-[10px] text-blue-600 dark:text-blue-400"
                }
              >
                {item.status}
              </span>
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
                <span className="mt-0.5 block font-mono text-[10px] tracking-wider text-muted-foreground/70">
                  {item.repo} #{item.number} · {formatter.format(new Date(item.date))}
                </span>
                <span className="mt-1 hidden text-xs leading-snug text-muted-foreground md:block">
                  {item.summary}
                </span>
              </span>
              <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-foreground/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
