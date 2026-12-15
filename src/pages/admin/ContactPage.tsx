import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

export function ContactPage() {
  const [contactTitle, setContactTitle] = useState("Let's build something");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.content()
      .then((c) => {
        setContactTitle(c.settings.contactTitle ?? "Let's build something");
        setEmail(c.settings.email ?? "");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading contact settings..." />;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      await api.saveSettings({
        contactTitle: contactTitle.trim() || "Let's build something",
        email: email.trim(),
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Contact Variables</h2>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm font-semibold text-emerald-400">Saved</span>}
          <Button isLoading={busy}>Save Contact</Button>
        </div>
      </div>

      <label className="grid gap-1.5 text-sm font-semibold">
        Section Title
        <input
          value={contactTitle}
          onChange={(e) => { setSaved(false); setContactTitle(e.target.value); }}
          placeholder="Let's build something"
          required
          className={input}
        />
      </label>

      <label className="grid gap-1.5 text-sm font-semibold">
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => { setSaved(false); setEmail(e.target.value); }}
          placeholder="you@example.com"
          required
          className={input}
        />
      </label>
    </form>
  );
}
