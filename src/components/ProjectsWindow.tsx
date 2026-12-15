import { Fragment, useState } from "react";
import type { Project } from "../types";
import { MarkdownContent } from "./MarkdownContent";
import { ProjectRepoMenu } from "./ProjectRepoMenu";

interface ProjectsWindowProps {
  projects: Project[];
  skillIconMap: Map<string, string>;
}

interface ProjectDetailCardProps {
  project: Project;
  skillIconMap: Map<string, string>;
  className?: string;
}

function ProjectDetailCard({ project, skillIconMap, className = "", framed = true }: ProjectDetailCardProps & { framed?: boolean }) {
  return (
    <div
      role="tabpanel"
      className={`flex w-full flex-col overflow-hidden ${
        framed
          ? "rounded-2xl border border-ink/50 bg-paper shadow-[0_22px_55px_rgba(0,0,0,0.6),0_6px_16px_rgba(0,0,0,0.35)]"
          : "bg-paper"
      } ${className}`}
    >
      {/* Sticky header bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-ink/25 bg-sun/60 px-5 py-3.5 md:px-7">
        <div className="flex min-w-0 items-center gap-2.5">
          <h3 className="truncate font-display text-xl font-extrabold tracking-tight md:text-2xl">
            {project.title}
          </h3>
          <span className="shrink-0 rounded-full border border-ink/50 bg-lilac/50 px-2.5 py-0.5 text-xs font-semibold">
            {project.year}
          </span>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-5 text-sm font-semibold">
          {project.live && (
            <a
              className="transition hover:text-flame"
              href={project.live}
              target="_blank"
              rel="noreferrer"
            >
              View live
            </a>
          )}
          <ProjectRepoMenu repo={project.repo} repos={project.repos} direction="down" />
        </div>
      </div>

      {/* Scrollable inner content */}
      <div className="flex-1 overflow-y-auto p-5 md:p-7">
        <MarkdownContent content={project.blurb} className="max-w-2xl" />
      </div>

      {/* Sticky footer bar (skills) */}
      {project.tech.length > 0 && (
        <div className="shrink-0 border-t border-ink/25 bg-sun/60 px-5 py-3 md:px-7">
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((t) => {
              const icon = skillIconMap.get(t.toLowerCase());
              return (
                <li
                  key={t}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink/50 bg-lilac/40 px-3 py-0.5 text-sm font-medium"
                >
                  {icon && (
                    <img src={icon} alt="" loading="lazy" className="size-3.5 shrink-0 object-contain" />
                  )}
                  <span>{t}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Split-pane 1:2 layout on desktop; inline accordion-style card below selected item on mobile. */
export function ProjectsWindow({ projects, skillIconMap }: ProjectsWindowProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (projects.length === 0) return null;

  const safeIndex = Math.min(selectedIndex, projects.length - 1);
  const active = projects[safeIndex];

  return (
    <div className="grid items-start gap-4 md:grid-cols-[1fr_2fr] md:gap-5">
      {/* Left pane (Desktop) / Inline list with card below active item (Mobile) */}
      <div
        role="tablist"
        aria-label="Projects list"
        className="overflow-y-auto md:max-h-[420px]"
      >
        {projects.map((p, i) => {
          const isSelected = i === safeIndex;
          return (
            <Fragment key={p._id ?? p.title}>
              <button
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedIndex(i)}
                className={`group flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-3 text-left transition-colors duration-150 ${
                  isSelected ? "text-flame" : ""
                }`}
              >
                <span
                  className={`truncate font-display text-lg font-bold tracking-tight ${
                    isSelected ? "text-flame" : "group-hover-rainbow-text"
                  }`}
                >
                  {p.title}
                </span>
                <span className="shrink-0 text-xs font-semibold opacity-65">{p.year}</span>
              </button>

              {isSelected && (
                <div className="pb-4 pt-1 md:hidden">
                  <ProjectDetailCard
                    project={p}
                    skillIconMap={skillIconMap}
                    className="max-h-[460px]"
                  />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      {/* Right pane (Desktop only): Laptop-ratio (16:10) 3D window with smooth vertical slide */}
      <div className="hidden w-full overflow-hidden rounded-2xl border border-ink/50 bg-paper shadow-[0_22px_55px_rgba(0,0,0,0.6),0_6px_16px_rgba(0,0,0,0.35)] md:block md:aspect-[16/10]">
        <div
          style={{
            transform: `translateY(-${safeIndex * 100}%)`,
            transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1)",
          }}
          className="h-full w-full transition-transform duration-500"
        >
          {projects.map((p) => (
            <ProjectDetailCard
              key={p._id ?? p.title}
              project={p}
              skillIconMap={skillIconMap}
              framed={false}
              className="h-full shrink-0"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
