import type { Config } from "@netlify/functions";
import { getDb } from "./_lib/db";
import { json } from "./_lib/http";

// Public: everything the homepage needs in a single, CDN-cached call.
export default async () => {
  const db = await getDb();
  const list = (name: string, filter: object = {}) =>
    db.collection(name).find(filter).sort({ position: 1 }).toArray();

  const [settings, skills, projects, achievements, gallery, resumes, reviews] = await Promise.all([
    db.collection<any>("settings").findOne({ _id: "main" }),
    list("skills"),
    list("projects", { visible: { $ne: false } }),
    list("achievements"),
    list("gallery"),
    list("resumes", { visible: { $ne: false } }),
    list("reviews", { approved: true }),
  ]);

  return json(
    { settings: settings ?? {}, skills, projects, achievements, gallery, resumes, reviews },
    200,
    { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=60" },
  );
};

export const config: Config = { path: "/api/content" };
