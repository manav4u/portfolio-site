import { ArrowUpRight } from "@/components/shared/site-icons";
import { projectsConfig } from "@/config/projects";

export function BuildingNow() {
  const project = projectsConfig.find((p) => p.status === "building" && p.enabled !== false);
  if (!project) return null;
  const href = project.githubUrl ?? project.liveUrl;
  return (
    <section className="hidden border-t border-dashed pt-6 lg:block">
      <h2 className="section-heading">Building now</h2>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block px-6 py-4 outline-none transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-1 focus-visible:ring-foreground/20 active:bg-muted/70"
      >
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt={project.imageAlt ?? project.title}
            loading="lazy"
            decoding="async"
            className="mb-3 aspect-[16/9] w-full rounded-[3px] border border-border/80 bg-muted/40 object-cover object-top transition-transform duration-300 group-hover:-rotate-[0.6deg] group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        ) : null}
        <span className="flex items-center gap-2 text-sm font-medium">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full rounded-full bg-blue-500/60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-blue-500" />
          </span>
          {project.title}
          <ArrowUpRight className="ml-auto size-3.5 text-muted-foreground/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </span>
        <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground">
          {project.tagline}. Public repository, in active development.
        </span>
      </a>
    </section>
  );
}
