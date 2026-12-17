import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Everything merged before this date is outside the feed (see config/open-source.ts). */
const FEED_START = "2026-11-09";

type GithubIssue = {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  repository_url: string;
  pull_request?: { merged_at: string | null };
};

function repoFromUrl(url: string) {
  return url.replace("https://api.github.com/repos/", "");
}

export async function GET() {
  // A token raises the rate limit from 60/h per IP to 5000/h. Without one the route
  // still answers, and if GitHub throttles it the page keeps its snapshot.
  const token = process.env.GITHUB_OSS_TOKEN;

  const query = encodeURIComponent("author:manav4u type:pr is:merged -user:manav4u");

  try {
    const res = await fetch(
      `https://api.github.com/search/issues?q=${query}&per_page=100&sort=updated`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "User-Agent": "manav-portfolio-open-source-feed",
        },
        cache: "no-store",
      },
    );

    if (!res.ok) {
      // 401 dead token, 403 rate limit, 5xx GitHub down: the page keeps its snapshot.
      return NextResponse.json({ error: `github_${res.status}` }, { status: 502 });
    }

    const data = (await res.json()) as { items?: GithubIssue[] };
    const items = (data.items ?? [])
      .filter((issue) => {
        const merged = issue.pull_request?.merged_at;
        return Boolean(merged) && merged!.slice(0, 10) >= FEED_START;
      })
      .filter((issue) => !repoFromUrl(issue.repository_url).startsWith("manav4u/"))
      .map((issue) => ({
        repo: repoFromUrl(issue.repository_url),
        number: issue.number,
        title: issue.title,
        url: issue.html_url,
        date: issue.pull_request!.merged_at!.slice(0, 10),
        body: issue.body ?? "",
      }))
      .sort((a, b) => b.date.localeCompare(a.date));

    return NextResponse.json({ items, count: items.length });
  } catch {
    return NextResponse.json({ error: "network" }, { status: 502 });
  }
}
