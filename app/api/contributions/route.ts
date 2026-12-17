import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const USER = "manav4u";
const WINDOW_DAYS = 365;

type Day = { date: string; count: number };

/** GitHub's contributions page ships one <td data-date> per day plus a tooltip
 *  that reads "3 contributions on January 5th." (or "No contributions on ..."). */
function parseDays(html: string): Day[] {
  const cells = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="(contribution-day-component-\d+-\d+)"/g)];
  const tips = new Map<string, string>();
  for (const m of html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
    tips.set(m[1], m[2]);
  }

  const byDate = new Map<string, number>();
  for (const [, date, id] of cells) {
    const text = tips.get(id) ?? "";
    const m = text.match(/^(No|\d+)\s+contribution/i);
    if (!m) continue;
    byDate.set(date, m[1].toLowerCase() === "no" ? 0 : Number(m[1]));
  }

  return [...byDate.entries()]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function GET() {
  try {
    const res = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: {
        "User-Agent": "manav-portfolio-contributions",
        Accept: "text/html",
      },
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ error: `github_${res.status}` }, { status: 502 });
    }

    const days = parseDays(await res.text());
    if (days.length < 300) {
      // Layout changed or a partial page: keep the snapshot rather than show a hole.
      return NextResponse.json({ error: "parse" }, { status: 502 });
    }

    const window = days.slice(-WINDOW_DAYS);
    return NextResponse.json({ days: window, source: "github" });
  } catch {
    return NextResponse.json({ error: "network" }, { status: 502 });
  }
}
