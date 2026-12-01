import { ArrowUpRight } from "@/components/shared/site-icons";
import { siteConfig } from "@/config/site";

/* Shown when the live GitHub section cannot mount (no GITHUB_TOKEN or the
   API is unavailable). The section — and its rail stop — must never just
   vanish: a visitor should always find a way through to the profile. */
export function GitHubFallback() {
  const username = siteConfig.personal.githubUsername;
  return (
    <section className="border-t border-dashed pt-6">
      <h2 className="section-heading mb-3 px-6">GitHub</h2>
      <div className="mx-6 mb-6 border-y border-dashed">
        <a
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-3 px-2 py-3 outline-none transition-colors duration-200 hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-1 focus-visible:ring-foreground/20"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium tracking-tight transition-colors group-hover:text-primary">
              github.com/{username}
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
              The live contribution graph is unavailable right now — the work
              itself is on my profile, and the selected pull requests are in
              the Open Source section above.
            </span>
          </span>
          <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-foreground/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </a>
      </div>
    </section>
  );
}
