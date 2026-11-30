"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  ImageIcon,
} from "lucide-react";
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  useReducedMotion,
  useSpring,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";

export type ProjectStatus = "building" | "new" | "shipped";

export interface ProjectExplorerItem {
  id: string;
  title: string;
  /** Secondary text beside the name. Falls back to the part of `title` after " — ". */
  subtitle?: string;
  year: number;
  description?: string;
  category?: string;
  tags?: string[];
  status?: ProjectStatus;
  href?: string;
  liveUrl?: string;
  githubUrl?: string;
  image?: string;
  imageAlt?: string;
  showImage?: boolean;
  enabled?: boolean;
  order?: number;
}

const defaultSampleProjects: ProjectExplorerItem[] = [
  {
    id: "zeno",
    title: "Zeno — AI Assistant for PostgreSQL",
    year: 2025,
    status: "building",
    category: "ai-tool",
    href: "https://zeno.example.com",
    image: "/zeno.png",
  },
  {
    id: "gridly",
    title: "Gridly — Modern UI Component Library",
    year: 2025,
    status: "new",
    category: "design-system",
    href: "https://gridly.example.com",
  },
  {
    id: "rixel",
    title: "Rixel — High Performance Pixel Canvas",
    year: 2024,
    status: "shipped",
    category: "webgl",
    href: "https://rixel.example.com",
    image: "/rixel.png",
  },
  {
    id: "aura",
    title: "Aura — Ambient Audio Workspace",
    year: 2024,
    status: "shipped",
    category: "audio",
    href: "https://aura.example.com",
  },
];

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHoverCapability(callback: () => void) {
  const mql = window.matchMedia(HOVER_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

const getHoverSnapshot = () => window.matchMedia(HOVER_QUERY).matches;
const getServerSnapshot = () => false;

const PREVIEW_WIDTH = 300;
const PREVIEW_HEIGHT = 300;

function clampPreviewX(x: number) {
  return Math.max(16, Math.min(x, window.innerWidth - PREVIEW_WIDTH - 16));
}
const PAPER_EDGE =
  "polygon(1% 2%, 12% 0.5%, 25% 1.5%, 38% 0%, 54% 1%, 69% 0.5%, 83% 1.5%, 98% 0%, 99% 14%, 98.5% 31%, 100% 48%, 99% 65%, 99.5% 82%, 98% 99%, 84% 98%, 70% 100%, 55% 98.5%, 40% 99.5%, 25% 98%, 11% 99.5%, 0% 98%, 1% 82%, 0% 65%, 1.5% 48%, 0.5% 31%, 1% 15%)";
const PAPER_TEXTURE = {
  backgroundImage:
    "radial-gradient(var(--foreground, #171717) 0.45px, transparent 0.65px)",
  backgroundSize: "3px 3px",
};

function PaperFolderIcon({
  open,
  className,
}: {
  open: boolean;
  className?: string;
}) {
  const patternId = useId();
  const silhouette = "m4 7 15-2 5 5 17-1 2 5 3 1-6 21-33 1-3-5Z";
  const front = open
    ? "M4 17 15 16 18 18 43 15 37 33 8 34Z"
    : "M7 15 18 14 21 16 39 15 38 33 8 34Z";

  return (
    <svg
      viewBox="0 0 48 40"
      aria-hidden="true"
      focusable="false"
      color="var(--cutout-ink, var(--foreground))"
      className={cn(
        "h-8 w-10 shrink-0 overflow-visible",
        "[--cutout-paper:var(--background)] dark:[--cutout-paper:var(--foreground)] dark:[--cutout-ink:var(--background)]",
        className,
      )}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <pattern
          id={patternId}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r="0.5" className="fill-current opacity-30" />
        </pattern>
      </defs>
      <g stroke="currentColor">
        <path
          d={silhouette}
          transform="translate(1 2)"
          fill="currentColor"
          strokeWidth="4"
          opacity="0.1"
        />
        <path
          d={silhouette}
          fill="var(--cutout-paper, var(--background))"
          stroke="var(--cutout-paper, var(--background))"
          strokeWidth="4"
        />
        <path
          d={silhouette}
          fill="color-mix(in oklch, var(--chart-2, #3b82f6) 14%, var(--cutout-paper, var(--background)))"
        />
        {open && (
          <path
            d="m7 12 12-2 5 5 15-1-1 19-29 2Z"
            fill="currentColor"
            fillOpacity="0.12"
            strokeWidth="1"
          />
        )}
        <path
          d="m8 10 9-1 3 3-12 1Z"
          fill="var(--chart-2, #3b82f6)"
          fillOpacity="0.85"
          strokeWidth="0.8"
        />
        <path
          d={front}
          fill="var(--cutout-paper, var(--background))"
          strokeWidth="1.2"
        />
        <path d={front} fill={`url(#${patternId})`} stroke="none" />
        <path
          d="m12 21 10-1v4l-10 1Z"
          fill="var(--chart-1, #f97316)"
          fillOpacity="0.7"
          stroke="none"
        />
        <path
          d="m12 28 20-1m-20 3 14-1"
          strokeWidth="0.7"
          opacity="0.55"
        />
      </g>
    </svg>
  );
}

function StatusBadge({ status }: { status: ProjectStatus }) {
  if (status === "shipped") return null;

  if (status === "building") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-blue-500/10 px-1.5 py-0.5 font-sans text-[10px] leading-none text-blue-600 dark:text-blue-400">
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-1.5 rounded-full bg-blue-500" />
        </span>
        building&hellip;
      </span>
    );
  }

  return (
    <span className="inline-flex shrink-0 items-center rounded-sm bg-amber-500/10 px-1.5 py-0.5 font-sans text-[10px] leading-none text-amber-600 dark:text-amber-400">
      new
    </span>
  );
}

interface PreviewHandlers {
  onPreviewStart: (
    project: ProjectExplorerItem,
    anchor?: DOMRect,
    pointer?: { x: number; y: number },
  ) => void;
  onPreviewEnd: () => void;
  showHoverPreview: boolean;
  /** Coarse pointers have no hover, so a tap opens an inline detail card instead of leaving the page. */
  touchExpand?: boolean;
  expanded?: boolean;
  onToggleExpand?: (id: string) => void;
  onProjectClick?: (project: ProjectExplorerItem, targetType: "case_study" | "external_url", url: string) => void;
  linkIcon?: ReactNode;
}

function WorkRow({
  project,
  onPreviewStart,
  onPreviewEnd,
  showHoverPreview,
  touchExpand,
  expanded,
  onToggleExpand,
  onProjectClick,
  linkIcon,
}: { project: ProjectExplorerItem } & PreviewHandlers) {
  const reduceMotion = useReducedMotion();
  const itemRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!touchExpand || !expanded) return;
    const timer = window.setTimeout(() => {
      itemRef.current?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }, 260);
    return () => window.clearTimeout(timer);
  }, [expanded, touchExpand]);
  const [titleName, titleSubtitle] = project.title.split(" — ");
  const name = project.subtitle ? project.title : titleName;
  const subtitle = project.subtitle ?? titleSubtitle;
  const href = project.href ?? project.liveUrl ?? (project.id ? `/project/${project.id}` : "#");
  const isExternal = Boolean(
    project.liveUrl ||
      (project.href &&
        (project.href.startsWith("http://") ||
          project.href.startsWith("https://"))),
  );

  const handleClick = () => {
    onProjectClick?.(project, isExternal ? "external_url" : "case_study", href);
  };

  return (
    <li ref={itemRef} className="relative scroll-mb-28">
      <Link
        href={href}
        data-work-row=""
        aria-expanded={touchExpand ? Boolean(expanded) : undefined}
        onClick={(event) => {
          if (touchExpand) {
            event.preventDefault();
            onToggleExpand?.(project.id);
            return;
          }
          handleClick();
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          const rows = Array.from(
            document.querySelectorAll<HTMLElement>("[data-work-row]"),
          );
          const index = rows.indexOf(event.currentTarget);
          const next = rows[index + (event.key === "ArrowDown" ? 1 : -1)];
          if (next) {
            event.preventDefault();
            next.focus();
          }
        }}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        onMouseEnter={
          showHoverPreview
            ? (event) =>
                onPreviewStart(project, undefined, {
                  x: event.clientX,
                  y: event.clientY,
                })
            : undefined
        }
        onMouseLeave={showHoverPreview ? onPreviewEnd : undefined}
        onFocus={
          showHoverPreview
            ? (event) =>
                onPreviewStart(
                  project,
                  event.currentTarget.getBoundingClientRect(),
                )
            : undefined
        }
        onBlur={showHoverPreview ? onPreviewEnd : undefined}
        className="group micro-transition flex min-h-11 items-center gap-2 rounded-sm px-3 py-2 hover:bg-muted/40 active:bg-muted/70 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20"
      >
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-10 w-[4.25rem] shrink-0 rounded-[3px] border border-border/80 bg-muted/40 object-cover object-top shadow-[0_1px_0_var(--border)] transition-transform duration-200 group-hover:-rotate-1 group-hover:scale-[1.04] motion-reduce:transition-none sm:h-11 sm:w-[4.75rem]"
          />
        ) : null}
        <span className="min-w-0 flex-1 text-sm font-medium leading-snug transition-colors group-hover:text-primary group-focus-visible:text-primary">
          {subtitle ? (
            <>
                <span className="inline font-medium text-foreground group-hover:text-primary group-focus-visible:text-primary">
                {name}
              </span>
              <span className="ml-2 inline font-normal text-muted-foreground md:ml-4">
                {subtitle}
              </span>
            </>
          ) : (
            name
          )}
          {project.description ? (
            <span className="mt-1 hidden text-xs font-normal leading-snug text-muted-foreground md:block [@media(hover:none)]:hidden">
              <span className="line-clamp-1 block">{project.description}</span>
            </span>
          ) : null}
        </span>

        {project.tags?.length ? (
          <span className="hidden shrink-0 items-center gap-1.5 lg:flex">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-sm bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors group-hover:bg-muted group-focus-visible:bg-muted"
              >
                {tag}
              </span>
            ))}
          </span>
        ) : null}

        {project.status ? <StatusBadge status={project.status} /> : null}

        <span
          aria-hidden="true"
          className="inline-flex shrink-0 text-muted-foreground/30 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:text-primary"
        >
          {linkIcon ?? <ArrowUpRight className="size-3.5" />}
        </span>
      </Link>
      <AnimatePresence initial={false}>
        {touchExpand && expanded ? (
          <m.div
            key="detail"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mx-3 mb-3 mt-1 space-y-3 rounded-sm border border-dashed p-3">
              {project.image && project.showImage !== false ? (
                <Image
                  src={project.image}
                  alt={project.imageAlt ?? ""}
                  width={600}
                  height={338}
                  sizes="(max-width: 640px) 90vw, 480px"
                  loading="eager"
                  className="aspect-video w-full rounded-sm bg-muted/50 object-cover saturate-[0.85]"
                />
              ) : null}
              {project.description ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
              ) : null}
              {project.tags?.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-sm bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onProjectClick?.(project, "external_url", project.liveUrl!)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-transform active:scale-95"
                  >
                    Live site <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onProjectClick?.(project, "external_url", project.githubUrl!)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-transform active:scale-95"
                  >
                    Source <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export type ProjectExplorerProps = {
  /** The list of projects to display. If omitted, sample projects will be shown. */
  projects?: ProjectExplorerItem[];
  /** Section heading text. Default: "Featured Projects". */
  title?: string;
  /** Hide the section label when the explorer lives inside an already-labelled surface.
   *  Also drops the section's top rule. */
  showHeading?: boolean;
  /** Choose whether every year or only the most recent year starts expanded. */
  defaultOpen?: "all" | "latest";
  /** Enable or disable the floating cursor hover image preview card. Default: true */
  showHoverPreview?: boolean;
  /** Optional callback fired when a project link is clicked. */
  onProjectClick?: (project: ProjectExplorerItem, targetType: "case_study" | "external_url", url: string) => void;
  /** Optional callback fired when a year folder is expanded or collapsed. */
  onYearToggle?: (year: number, action: "expand" | "collapse") => void;
  /** Replace the arrow shown at the end of each row. Default: lucide `ArrowUpRight`. */
  linkIcon?: ReactNode;
  /** Artwork for the year toggle, with the current expanded state. */
  yearIcon?: ComponentType<{ open: boolean; className?: string }>;
  /** Optional DOM id for the section container */
  id?: string;
  /** Additional classes for the container section */
  className?: string;
};

export function ProjectExplorer({
  projects = defaultSampleProjects,
  title = "Featured Projects",
  showHeading = true,
  defaultOpen = "all",
  showHoverPreview = true,
  id,
  onProjectClick,
  onYearToggle,
  linkIcon,
  yearIcon: YearIcon = PaperFolderIcon,
  className,
}: ProjectExplorerProps) {
  const [activeProject, setActiveProject] = useState<ProjectExplorerItem | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const projectsByYear = useMemo(() => {
    const enabledProjects = projects
      .filter((item) => item.enabled !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return enabledProjects
      .reduce<{ year: number; projects: ProjectExplorerItem[] }[]>((groups, project) => {
        const group = groups.find((g) => g.year === project.year);
        if (group) {
          group.projects.push(project);
        } else {
          groups.push({ year: project.year, projects: [project] });
        }
        return groups;
      }, [])
      .sort((a, b) => b.year - a.year);
  }, [projects]);

  const [openYears, setOpenYears] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    projectsByYear.forEach((group, index) => {
      initial[group.year] = defaultOpen === "all" || index === 0;
    });
    return initial;
  });

  const toggleYear = useCallback((year: number) => {
    setOpenYears((prev) => {
      const willBeOpen = !prev[year];
      onYearToggle?.(year, willBeOpen ? "expand" : "collapse");
      return {
        ...prev,
        [year]: willBeOpen,
      };
    });
  }, [onYearToggle]);

  const canHover = useSyncExternalStore(
    subscribeHoverCapability,
    getHoverSnapshot,
    getServerSnapshot,
  );
  const prefersReducedMotion = useReducedMotion();

  const springX = useSpring(0, { stiffness: 260, damping: 26, mass: 0.6 });
  const springY = useSpring(0, { stiffness: 260, damping: 26, mass: 0.6 });

  useEffect(() => {
    const hide = () => setActiveProject(null);
    window.addEventListener("scroll", hide, { passive: true });
    return () => window.removeEventListener("scroll", hide);
  }, []);

  const handleMouseMove = useCallback(
    (event: React.MouseEvent) => {
      if (!showHoverPreview || !activeProject) return;
      const flip = event.clientX > window.innerWidth - PREVIEW_WIDTH - 48;
      springX.set(
        clampPreviewX(event.clientX + (flip ? -(PREVIEW_WIDTH + 24) : 24)),
      );
      springY.set(
        Math.max(
          16,
          Math.min(
            event.clientY - PREVIEW_HEIGHT / 2,
            window.innerHeight - PREVIEW_HEIGHT - 24,
          ),
        ),
      );
    },
    [springX, springY, showHoverPreview, activeProject],
  );

  const handlePreviewStart = useCallback(
    (
      project: ProjectExplorerItem,
      anchor?: DOMRect,
      pointer?: { x: number; y: number },
    ) => {
      if (!showHoverPreview) return;
      // The card appears where the cursor already is. Without this it springs in
      // from the top-left corner of the screen on the first hover.
      const firstShow = activeProject === null;
      setActiveProject(project);
      let nextX: number | null = null;
      let nextY: number | null = null;
      if (anchor) {
        // Keyboard: the card sits under the focused row, right-aligned, so it never
        // lands on the sidebar and never hides the row that has focus.
        nextX = clampPreviewX(anchor.right - PREVIEW_WIDTH - 8);
        const below = anchor.bottom + 8;
        nextY =
          below + PREVIEW_HEIGHT + 16 <= window.innerHeight
            ? below
            : Math.max(16, anchor.top - PREVIEW_HEIGHT - 8);
      } else if (pointer) {
        const flip = pointer.x > window.innerWidth - PREVIEW_WIDTH - 48;
        nextX = clampPreviewX(pointer.x + (flip ? -(PREVIEW_WIDTH + 24) : 24));
        nextY = Math.max(
          16,
          Math.min(
            pointer.y - PREVIEW_HEIGHT / 2,
            window.innerHeight - PREVIEW_HEIGHT - 24,
          ),
        );
      }
      if (nextX === null || nextY === null) return;
      if (firstShow) {
        springX.jump(nextX);
        springY.jump(nextY);
      } else {
        springX.set(nextX);
        springY.set(nextY);
      }
    },
    [springX, springY, showHoverPreview, activeProject],
  );

  const handlePreviewEnd = useCallback(() => setActiveProject(null), []);

  const showPreview = showHoverPreview && canHover && !prefersReducedMotion && Boolean(activeProject);

  const hasImage = Boolean(
    activeProject?.image && activeProject?.showImage !== false,
  );

  return (
    <LazyMotion features={domAnimation}>
      {showHoverPreview ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute size-px overflow-hidden opacity-0"
        >
          {projects
            .filter((item) => item.image && item.showImage !== false)
            .map((item) => (
              <Image
                key={item.id}
                src={item.image!}
                alt=""
                width={600}
                height={338}
                sizes="276px"
                loading="eager"
              />
            ))}
        </div>
      ) : null}
    <section
      id={id}
      className={cn(showHeading && "border-t border-dashed", "pt-6", className)}
    >
      {showHeading ? (
        <h2 className="no-js-visible section-heading mb-3">
          {title}
        </h2>
      ) : null}

      <div
        className="flex flex-col gap-5 px-4 sm:px-6"
        onMouseMove={handleMouseMove}
        onMouseLeave={handlePreviewEnd}
      >
        {projectsByYear.map((group) => {
          const isOpen = openYears[group.year] ?? true;

          return (
            <div key={group.year}>
              <button
                type="button"
                onClick={() => toggleYear(group.year)}
                aria-expanded={isOpen}
                className="group mb-1 flex min-h-10 cursor-pointer select-none items-center gap-1.5 rounded-sm px-1 py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/40"
              >
                <YearIcon
                  open={isOpen}
                  className="-rotate-6 transition-transform duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:-rotate-12 motion-safe:group-focus-visible:-translate-y-0.5 motion-safe:group-focus-visible:-rotate-12 motion-reduce:rotate-0 motion-reduce:transition-none"
                />
                <span className="relative isolate -rotate-2 px-2.5 py-1 font-serif text-xl italic leading-none text-foreground transition-transform duration-200 motion-safe:group-hover:rotate-0 motion-safe:group-focus-visible:rotate-0 motion-reduce:rotate-0 motion-reduce:transition-none">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-muted/70"
                    style={{ clipPath: PAPER_EDGE }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 opacity-[0.08]"
                    style={{ ...PAPER_TEXTURE, clipPath: PAPER_EDGE }}
                  />
                  {group.year}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <m.ul
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="ml-2 overflow-hidden"
                  >
                    {group.projects.map((project) => (
                      <WorkRow
                        key={project.id}
                        project={project}
                        onPreviewStart={handlePreviewStart}
                        onPreviewEnd={handlePreviewEnd}
                        showHoverPreview={showHoverPreview}
                        touchExpand={!canHover}
                        expanded={expandedId === project.id}
                        onToggleExpand={(id) => setExpandedId((cur) => (cur === id ? null : id))}
                        onProjectClick={onProjectClick}
                        linkIcon={linkIcon}
                      />
                    ))}
                  </m.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {showPreview && activeProject ? (
          <m.div
            key={activeProject.id}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 1.5 }}
            exit={{ opacity: 0, scale: 0.95, rotate: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: springX, y: springY }}
            className="pointer-events-none fixed left-0 top-0 z-50 w-[300px] drop-shadow-[2px_4px_6px_var(--border)]"
          >
            <div
              className="relative isolate bg-card p-3 text-card-foreground"
              style={{ clipPath: PAPER_EDGE }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
                style={PAPER_TEXTURE}
              />
              <div className="relative overflow-hidden bg-muted/40">
                {hasImage ? (
                  <Image
                    src={activeProject.image!}
                    alt={activeProject.imageAlt ?? ""}
                    width={600}
                    height={338}
                    sizes="276px"
                    className="aspect-video w-full object-cover saturate-[0.7]"
                  />
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center text-muted-foreground">
                    <ImageIcon aria-hidden="true" className="size-8 stroke-[1.25]" />
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply dark:mix-blend-screen"
                  style={PAPER_TEXTURE}
                />
              </div>
              <div className="flex items-start gap-3 pt-2">
                <div className="line-clamp-2 min-w-0 flex-1 font-serif text-lg italic leading-5">
                  {activeProject.title}
                </div>
                <span className="shrink-0 pt-1 font-mono text-[10px] text-muted-foreground">
                  {activeProject.year}
                </span>
              </div>
              {activeProject.subtitle ? (
                <p className="line-clamp-2 pt-1.5 text-[11px] leading-snug text-muted-foreground">
                  {activeProject.subtitle}
                </p>
              ) : null}
              {activeProject.tags?.length ? (
                <div className="flex flex-wrap gap-1 pt-2">
                  {activeProject.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-sm bg-muted/70 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {activeProject.status === "building" ? (
                    <span className="rounded-sm bg-blue-500/10 px-1.5 py-0.5 font-mono text-[9px] text-blue-600 dark:text-blue-400">
                      in development
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </section>
    </LazyMotion>
  );
}

export default ProjectExplorer;
