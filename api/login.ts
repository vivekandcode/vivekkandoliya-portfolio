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
  const { password } = (await req.json()) as { password?: string };
  const ok = !!password && (await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH!));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // slow down brute force
    return json({ error: "Wrong password" }, 401);
  }
  return json({ ok: true }, 200, { "Set-Cookie": authCookie(await signToken()) });
}
