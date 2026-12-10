import { getDb } from "./_lib/db.js";
import { json } from "./_lib/http.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const b = (await req.json()) as Record<string, string>;
  if (b.website) return json({ ok: true }); // honeypot

  const name = (b.name ?? "").trim().slice(0, 100);
  const contact = (b.contact ?? "").trim().slice(0, 150);
  const message = (b.message ?? "").trim().slice(0, 2000);
  if (name.length < 2) {
    return json({ error: "Please enter a valid name (at least 2 characters)" }, 400);
  }
  if (!EMAIL_RE.test(contact)) {
    return json({ error: "Please enter a valid email address" }, 400);
  }
  if (message.length < 5) {
    return json({ error: "Please enter a message (at least 5 characters)" }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return json({ error: "Email service is not configured (missing RESEND_API_KEY)" }, 500);
  }

  const db = await getDb();
  const settings = await db.collection<any>("settings").findOne({ _id: "main" });
  const toEmail = settings?.email || process.env.CONTACT_EMAIL;
  if (!toEmail) {
    return json({ error: "Recipient email is not configured" }, 500);
  }

  const fromEnv = process.env.RESEND_FROM;
  const from = fromEnv && !fromEnv.toLowerCase().includes("@gmail.com")
    ? fromEnv
    : "Portfolio Contact <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject: `Portfolio inquiry from ${name}`,
      text: `Name: ${name}\nContact: ${contact}\n\nMessage:\n${message}`,
    }),
  });

  if (!res.ok) {
    console.error("Resend error:", await res.text().catch(() => res.statusText));
    return json({ error: "Something went wrong" }, 502);
  }

  return json({ ok: true }, 200);
}
