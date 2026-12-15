import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { Button } from "./Button";

const field = "rounded-lg border border-ink/50 bg-paper px-3.5 py-2 text-ink placeholder:text-ink/50";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = ((f.get("name") as string) ?? "").trim();
    const contact = ((f.get("contact") as string) ?? "").trim();
    const message = ((f.get("message") as string) ?? "").trim();
    const website = (f.get("website") as string) ?? "";

    setError("");
    setSent(false);

    if (name.length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!EMAIL_RE.test(contact)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (message.length < 5) {
      setError("Please enter a message (at least 5 characters).");
      return;
    }

    setBusy(true);
    try {
      await api.sendContact({ name, contact, message, website });
      form.reset();
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid w-full gap-3 rounded-2xl border border-ink/50 bg-paper p-6">
      <h3 className="font-display text-xl font-bold">Send a message</h3>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" placeholder="Your name" required minLength={2} maxLength={100} aria-label="Your name" className={field} />
        <input name="contact" type="email" placeholder="Your email" required maxLength={150} aria-label="Your email" className={field} />
      </div>
      <textarea
        name="message"
        rows={4}
        placeholder="Ask a question or tell me about your project..."
        required
        aria-label="Your message"
        className={field}
      />
      {error && <p role="alert" className="text-sm font-semibold text-flame">{error}</p>}
      {sent && <p className="text-sm font-semibold text-emerald-400">Message sent! I will get back to you soon.</p>}
      <div className="flex justify-start">
        <Button isLoading={busy} className="px-5">Send message</Button>
      </div>
    </form>
  );
}
