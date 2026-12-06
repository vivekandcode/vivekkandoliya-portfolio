import type { Config } from "@netlify/functions";
import { v2 as cloudinary } from "cloudinary";
import { isAdmin } from "./_lib/auth";
import { json } from "./_lib/http";

// Admin-only: the browser uploads straight to Cloudinary using this one-time signature.
export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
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
};

export const config: Config = { path: "/api/sign-upload" };
