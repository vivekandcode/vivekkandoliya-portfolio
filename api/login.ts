import bcrypt from "bcryptjs";
import { authCookie, isAdmin, signToken } from "./_lib/auth.js";
import { json } from "./_lib/http.js";

export async function GET(req: Request) {
  return json({ admin: await isAdmin(req) });
}

export async function DELETE() {
  return json({ ok: true }, 200, { "Set-Cookie": authCookie("", 0) });
}

export async function POST(req: Request) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) {
    return json({ error: "Server misconfigured: ADMIN_PASSWORD_HASH is not set" }, 500);
  }
  if (!process.env.JWT_SECRET) {
    return json({ error: "Server misconfigured: JWT_SECRET is not set" }, 500);
  }

  let password: string | undefined;
  try {
    ({ password } = (await req.json()) as { password?: string });
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const ok = !!password && (await bcrypt.compare(password, hash));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slow down brute force
    return json({ error: "Wrong password" }, 401);
  }
  return json({ ok: true }, 200, { "Set-Cookie": authCookie(await signToken()) });
}
