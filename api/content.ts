import { getDb } from "./_lib/db.js";
import { json } from "./_lib/http.js";

// Public: everything the homepage needs in a single, CDN-cached call.
export async function GET() {
  const db = await getDb();
  const list = (name: string, filter: object = {}) =>
    db.collection(name).find(filter).sort({ position: 1 }).toArray();

  const [settings, skills, projects, achievements, gallery, reviews] = await Promise.all([
    db.collection<any>("settings").findOne({ _id: "main" }),
    list("skills"),
    list("projects", { visible: { $ne: false } }),
    list("achievements"),
    list("gallery"),
    list("reviews", { approved: true }),
  ]);

  return json(
    { settings: settings ?? {}, skills, projects, achievements, gallery, reviews },
    200,
    { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  );
}
