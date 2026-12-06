import { SignJWT, jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET!);
const WEEK = 60 * 60 * 24 * 7;

export const signToken = () =>
  new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());

export const authCookie = (token: string, maxAge = WEEK) =>
  `token=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;

export async function isAdmin(req: Request): Promise<boolean> {
  const match = /(?:^|;\s*)token=([^;]+)/.exec(req.headers.get("cookie") ?? "");
  if (!match) return false;
  try {
    await jwtVerify(match[1], secret());
    return true;
  } catch {
    return false;
  }
}
