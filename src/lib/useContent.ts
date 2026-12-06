import { useEffect, useState } from "react";
import { api } from "./api";
import { fallback } from "./fallback";
import type { Content } from "../types";

/** Starts with fallback content, swaps in live data when the API answers. */
export function useContent(): Content {
  const [content, setContent] = useState<Content>(fallback);

  useEffect(() => {
    api.content()
      .then((c) =>
        setContent({
          settings: { ...fallback.settings, ...c.settings },
          skills: c.skills?.length ? c.skills : fallback.skills,
          projects: c.projects?.length ? c.projects : fallback.projects,
          achievements: c.achievements?.length ? c.achievements : fallback.achievements,
          gallery: c.gallery ?? [],
          reviews: c.reviews ?? [],
        }),
      )
      .catch(() => {}); // keep fallback
  }, []);

  return content;
}
