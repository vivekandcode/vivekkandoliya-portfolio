import { useEffect, useRef, useState } from "react";
import type { ProjectRepo } from "../types";

interface ProjectRepoMenuProps {
  repo?: string;
  repos?: ProjectRepo[];
  direction?: "up" | "down";
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

/** Direct GitHub link when 1 repo exists, or a popup menu when multiple repos exist. */
export function ProjectRepoMenu({ repo, repos, direction = "up" }: ProjectRepoMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const list: ProjectRepo[] =
    repos && repos.length > 0 ? repos : repo ? [{ label: "GitHub", url: repo }] : [];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (list.length === 0) return null;

  if (list.length === 1) {
    return (
      <a
        href={list[0].url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 transition hover:text-flame"
      >
        <GitHubIcon />
        <span>Github Repo</span>
      </a>
    );
  }

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-flame"
      >
        <GitHubIcon />
        <span>Github Repo</span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`size-4 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 z-30 grid min-w-[180px] gap-1 rounded-xl border border-ink/50 bg-paper p-1.5 shadow-xl ${
            direction === "down" ? "top-full mt-2" : "bottom-full mb-2"
          }`}
        >
          {list.map((item, idx) => (
            <a
              key={`${item.label}-${idx}`}
              role="menuitem"
              href={item.url}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-sun hover:text-flame"
            >
              <span className="inline-flex items-center gap-2">
                <GitHubIcon />
                <span>{item.label}</span>
              </span>
              <span aria-hidden="true" className="text-xs opacity-60">↗</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

