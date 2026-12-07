import { v2 as cloudinary } from "cloudinary";
import { isAdmin } from "./_lib/auth.js";
import { json } from "./_lib/http.js";

// Admin-only: the browser uploads straight to Cloudinary using this one-time signature.
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return json({ error: "Unauthorized" }, 401);

  const timestamp = Math.round(Date.now() / 1000);
  const folder = "portfolio";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!,
  );
  return json({
    signature,
    timestamp,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
  });
}
