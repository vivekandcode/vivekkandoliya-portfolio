import { useEffect, useState } from "react";
import { api } from "./api";
import { fallback } from "./fallback";
import type { Content } from "../types";

export interface ContentState extends Content {
  loading: boolean;
}

/** Starts with fallback content, tracks loading state, and swaps in live data when the API answers. */
export function useContent(): ContentState {
  const [content, setContent] = useState<Content>(fallback);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api.content()
      .then((c) => {
        if (cancelled) return;
        setContent({
          settings: { ...fallback.settings, ...c.settings },
          skills: c.skills?.length ? c.skills : fallback.skills,
          projects: c.projects?.length ? c.projects : fallback.projects,
          achievements: c.achievements?.length ? c.achievements : fallback.achievements,
          gallery: c.gallery ?? [],
          resumes: c.resumes ?? [],
          reviews: c.reviews ?? [],
        });
      })
      .catch(() => {}) // keep fallback
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return { ...content, loading };
}
