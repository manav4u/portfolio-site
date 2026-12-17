import { About } from "@/components/landing/about";
import { Experience } from "@/components/landing/experience";
import { Footer } from "@/components/landing/footer";
import { GitHubSection } from "@/components/landing/github-section";
import { BuildingNow } from "@/components/landing/building-now";
import { Hero } from "@/components/landing/hero";
import { OpenSourceSection } from "@/components/landing/open-source-section";
import { ContributionVariants } from "@/components/open-source/contribution-variants";
import { ProfileBanner } from "@/components/landing/profile-banner";
import { HomeProjectExplorer } from "@/components/landing/home-project-explorer";
import { HomeSectionRail } from "@/components/landing/home-section-rail";
import { GitSkeleton } from "@/components/skeletons/github-skeleton";
import { Skills } from "@/components/landing/skills";
import Social from "@/components/landing/social";
import { PixelDissolve } from "@/components/ui/pixel-dissolve";
import { Reveal } from "@/components/shared/reveal";
import { SideNote } from "@/components/shared/side-note";
import { projectsConfig, projectsSectionConfig } from "@/config/projects";
import { sectionNotes } from "@/config/section-notes";
import { siteConfig } from "@/config/site";
import type { SectionId } from "@/config/types";
import type { ReactElement } from "react";
import { Suspense } from "react";
import type { ProjectExplorerItem } from "@/components/project-explorer";

/* The explorer never reads case-study content, tags, or status, so those
   fields stay on the server instead of crossing the client boundary. */
const explorerProjects: ProjectExplorerItem[] = projectsConfig.map(
  (project) => ({
    id: project.id,
    title: project.title,
    subtitle: project.tagline,
    year: project.year,
    description: project.description,
    category: project.category,
    tags: project.tags,
    status: project.status,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    image: project.image,
    imageAlt: project.imageAlt,
    enabled: project.enabled,
    order: project.order,
  }),
);

// Disabled sections (experience, services, workflow, contact) are intentionally
// omitted here so Turbopack does not include their client chunks in `/` while
// their sectionFlags remain false. Re-add a factory here when enabling one.
const staticSections: Partial<
  Record<Exclude<SectionId, "github">, () => ReactElement>
> = {
  socials: () => <Social />,
  skills: () => <Skills />,
  about: () => <About />,
  experience: () => <Experience />,
  projects: () => (
    <HomeProjectExplorer
      projects={explorerProjects}
      title={projectsSectionConfig.title}
    />
  ),
};

export default function Home() {
  const showGithub =
    siteConfig.sectionFlags.github && Boolean(process.env.GITHUB_TOKEN);
  const visibleSections = siteConfig.sectionOrder.filter(
    (id) => siteConfig.sectionFlags[id] && (id !== "github" || showGithub),
  );

  return (
    <>
      <main
        id="main-content"
        className="relative flex min-h-dvh flex-col gap-y-0 overflow-x-clip border-x bg-background pt-0 xl:overflow-x-visible"
      >
        <div id="hero" className="bg-background scroll-mt-20">
          <ProfileBanner />
        </div>
        <div className="flex flex-col lg:grid lg:grid-cols-[19.5rem_minmax(0,1fr)]">
          <aside className="contents lg:relative lg:z-20 lg:block lg:self-start lg:border-r lg:border-dashed lg:bg-background lg:pb-6 lg:sticky lg:top-20">
            <div className="order-1 bg-background lg:order-none">
              <Reveal>
                <Hero />
              </Reveal>
            </div>
            <div id="socials" className="relative order-3 mt-4 scroll-mt-20 bg-background lg:order-none lg:mt-6">
              <Reveal index={1}>
                <Social />
              </Reveal>
            </div>
            <div className="order-4 mt-6 bg-background lg:order-none">
              <Reveal index={2}>
                <BuildingNow />
              </Reveal>
            </div>
          </aside>
          <div className="order-2 flex min-w-0 flex-col gap-y-4 pt-4 lg:order-none lg:pt-0">
            {siteConfig.sectionOrder.map((sectionId, sectionIndex) => {
              if (sectionId === "socials") return null;
              if (
                !siteConfig.sectionFlags[sectionId] ||
                (sectionId === "github" && !showGithub)
              ) {
                return null;
              }
              const renderSection =
                sectionId === "github" ? null : staticSections[sectionId];
              if (sectionId !== "github" && !renderSection) {
                return null;
              }
              const content =
                sectionId === "github" ? (
                  <Suspense key="github" fallback={<GitSkeleton />}>
                    <GitHubSection />
                  </Suspense>
                ) : (
                  renderSection!()
                );
              const note = sectionNotes[sectionId];
              return (
                <div key={sectionId}>
                  <div
                    id={sectionId}
                    className="relative scroll-mt-20 bg-background"
                  >
                    {note && <SideNote side={note.side}>{note.text}</SideNote>}
                    <Reveal index={sectionIndex}>{content}</Reveal>
                  </div>
                  {sectionId === "projects" && (
                    <div id="open-source" className="relative mt-4 scroll-mt-20 bg-background">
                      <Reveal>
                        <ContributionVariants />
                      </Reveal>
                      <Reveal>
                        <OpenSourceSection />
                      </Reveal>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
      <HomeSectionRail
        items={[
          { id: "hero", label: "Top" },
          ...visibleSections.map((id) => ({
            id,
            label: id === "github" ? "GitHub" : `${id.charAt(0).toUpperCase()}${id.slice(1)}`,
          })),
        ]}
      />
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-[var(--frame-max-w)]">
        <div aria-hidden="true" className="bottom-blur" />
        <PixelDissolve />
      </div>
    </>
  );
}
