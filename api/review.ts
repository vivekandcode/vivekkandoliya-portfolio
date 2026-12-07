import { getDb } from "./_lib/db.js";
import { json } from "./_lib/http.js";

// Public: visitors can submit a review; it stays hidden until you approve it in /admin.
export async function POST(req: Request) {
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
}
