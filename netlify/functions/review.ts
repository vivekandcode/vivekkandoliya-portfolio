import type { Config } from "@netlify/functions";
import { getDb } from "./_lib/db";
import { json } from "./_lib/http";

// Public: visitors can submit a review; it stays hidden until you approve it in /admin.
export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const b = (await req.json()) as Record<string, string>;
  if (b.website) return json({ ok: true }); // honeypot: bots fill this hidden field

  const author = (b.author ?? "").trim().slice(0, 80);
  const text = (b.text ?? "").trim().slice(0, 600);
  if (!author || text.length < 10) return json({ error: "Name and a longer review are required" }, 400);

  const db = await getDb();
  await db.collection("reviews").insertOne({
    author,
    role: (b.role ?? "").trim().slice(0, 80),
    text,
    approved: false,
    position: Date.now(),
  });
  return json({ ok: true }, 201);
};

export const config: Config = { path: "/api/review" };
