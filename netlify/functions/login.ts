import type { Config } from "@netlify/functions";
import bcrypt from "bcryptjs";
import { authCookie, isAdmin, signToken } from "./_lib/auth";
import { json } from "./_lib/http";

export default async (req: Request) => {
  if (req.method === "GET") return json({ admin: await isAdmin(req) });

  if (req.method === "DELETE") return json({ ok: true }, 200, { "Set-Cookie": authCookie("", 0) });

  if (req.method === "POST") {
    const { password } = (await req.json()) as { password?: string };
    const ok = !!password && (await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH!));
    if (!ok) {
      await new Promise((r) => setTimeout(r, 800)); // slow down brute force
      return json({ error: "Wrong password" }, 401);
    }
    return json({ ok: true }, 200, { "Set-Cookie": authCookie(await signToken()) });
  }
  return json({ error: "Method not allowed" }, 405);
};

export const config: Config = { path: "/api/login" };
