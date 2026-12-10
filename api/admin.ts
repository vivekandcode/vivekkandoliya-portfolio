import { ObjectId } from "mongodb";
import { v2 as cloudinary } from "cloudinary";
import { getDb } from "./_lib/db.js";
import { isAdmin } from "./_lib/auth.js";
import { json } from "./_lib/http.js";

const COLLECTIONS = ["skills", "projects", "achievements", "gallery", "resumes", "reviews"];

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/*  GET    /api/admin/:collection            list all (incl. hidden / unapproved)
    POST   /api/admin/:collection            create
    POST   /api/admin/:collection/reorder    body { ids: string[] }
    PUT    /api/admin/:collection/:id        update
    DELETE /api/admin/:collection/:id        delete (gallery also removes from Cloudinary)
    PUT    /api/admin/settings               upsert site settings                     */
async function handle(req: Request) {
  if (!(await isAdmin(req))) return json({ error: "Unauthorized" }, 401);

  const [, , , name, id] = new URL(req.url).pathname.split("/");
  const db = await getDb();

  if (name === "settings" && req.method === "PUT") {
    await db.collection<any>("settings").updateOne({ _id: "main" }, { $set: await req.json() }, { upsert: true });
    return json({ ok: true });
  }
  if (!COLLECTIONS.includes(name)) return json({ error: "Unknown collection" }, 404);
  const col = db.collection<any>(name);

  if (req.method === "GET") return json(await col.find().sort({ position: 1 }).toArray());

  if (req.method === "POST" && id === "reorder") {
    const { ids } = (await req.json()) as { ids: string[] };
    await col.bulkWrite(
      ids.map((i, position) => ({ updateOne: { filter: { _id: new ObjectId(i) }, update: { $set: { position } } } })),
    );
    return json({ ok: true });
  }

  if (req.method === "POST") {
    const { _id, ...doc } = await req.json();
    const last = await col.find().sort({ position: -1 }).limit(1).next();
    doc.position = (last?.position ?? -1) + 1;
    const res = await col.insertOne(doc);
    return json({ ...doc, _id: res.insertedId }, 201);
  }

  if (!id) return json({ error: "Missing id" }, 400);
  const _id = new ObjectId(id);

  if (req.method === "PUT") {
    const { _id: _ignore, ...patch } = await req.json();
    if (name === "skills" && "iconPublicId" in patch) {
      const existing = await col.findOne({ _id });
      if (existing?.iconPublicId && existing.iconPublicId !== patch.iconPublicId) {
        await cloudinary.uploader.destroy(existing.iconPublicId, { resource_type: "image" });
      }
    }
    await col.updateOne({ _id }, { $set: patch });
    return json({ ok: true });
  }

  if (req.method === "DELETE") {
    if (name === "gallery" || name === "resumes") {
      const item = await col.findOne({ _id });
      if (item?.publicId) {
        await cloudinary.uploader.destroy(item.publicId, {
          resource_type: item.resourceType || "image",
        });
      }
    } else if (name === "skills") {
      const item = await col.findOne({ _id });
      if (item?.iconPublicId) {
        await cloudinary.uploader.destroy(item.iconPublicId, { resource_type: "image" });
      }
    }
    await col.deleteOne({ _id });
    return json({ ok: true });
  }
  return json({ error: "Method not allowed" }, 405);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
