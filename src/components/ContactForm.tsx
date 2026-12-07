import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { Button } from "./Button";

const field = "rounded-lg border-2 border-ink bg-paper px-3.5 py-2 text-ink placeholder:text-ink/50";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy(true);
    setError("");
    setSent(false);
    try {
      await api.sendContact({
        name: f.get("name") as string,
        contact: f.get("contact") as string,
        message: f.get("message") as string,
        website: f.get("website") as string,
      });
      form.reset();
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto grid w-full max-w-3xl gap-3 rounded-2xl border-2 border-ink bg-paper p-6">
      <h3 className="font-display text-xl font-bold">Send a message</h3>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" placeholder="Your name" required aria-label="Your name" className={field} />
        <input name="contact" placeholder="Your email or phone" required aria-label="Your email or phone" className={field} />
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
        <Button isLoading={busy} className="px-5 py-2">Send message</Button>
      </div>
    </form>
  );
}
