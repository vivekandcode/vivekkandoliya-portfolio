import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";

const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5";

interface LinkItem {
  label: string;
  href: string;
}

export function ContactPage() {
  const [contactTitle, setContactTitle] = useState("Let's build something");
  const [email, setEmail] = useState("");
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.content()
      .then((c) => {
        setContactTitle(c.settings.contactTitle ?? "Let's build something");
        setEmail(c.settings.email ?? "");
        setLinks(c.settings.links ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading contact settings..." />;

  const updateLink = (index: number, field: keyof LinkItem, value: string) => {
    setSaved(false);
    setLinks((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addLink = () => {
    setSaved(false);
    setLinks((prev) => [...prev, { label: "", href: "" }]);
  };

  const removeLink = (index: number) => {
    setSaved(false);
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      const cleanedLinks = links
        .map((l) => ({ label: l.label.trim(), href: l.href.trim() }))
        .filter((l) => l.label && l.href);
      setLinks(cleanedLinks);
      await api.saveSettings({
        contactTitle: contactTitle.trim() || "Let's build something",
        email: email.trim(),
        links: cleanedLinks,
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

      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold">Links (GitHub, LinkedIn, etc.)</span>
          <Button type="button" onClick={addLink}>+ Add Link</Button>
        </div>

        {links.map((link, idx) => (
          <div key={idx} className="flex flex-wrap items-center gap-2 rounded-lg border border-ink/20 bg-lilac/30 p-2.5">
            <input
              value={link.label}
              onChange={(e) => updateLink(idx, "label", e.target.value)}
              placeholder="Label (e.g. GitHub)"
              aria-label={`Link ${idx + 1} label`}
              className={`${input} w-40`}
            />
            <input
              type="url"
              value={link.href}
              onChange={(e) => updateLink(idx, "href", e.target.value)}
              placeholder="https://..."
              aria-label={`Link ${idx + 1} URL`}
              className={`${input} min-w-[200px] flex-1`}
            />
            <Button type="button" onClick={() => removeLink(idx)}>Delete</Button>
          </div>
        ))}
      </div>
    </form>
  );
}
