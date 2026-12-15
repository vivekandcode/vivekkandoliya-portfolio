import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

interface HeroFields {
  logoText: string;
  name: string;
  role: string;
  tagline: string;
}

export function HeroPage() {
  const [fields, setFields] = useState<HeroFields>({
    logoText: "",
    name: "",
    role: "",
    tagline: "",
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.content()
      .then((c) => {
        const s = c.settings;
        setFields({
          logoText: s.logoText ?? s.name?.split(" ").map((w) => w[0]).join("") ?? "",
          name: s.name ?? "",
          role: s.role ?? "",
          tagline: s.tagline ?? "",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading hero settings..." />;

  const update = (key: keyof HeroFields, value: string) => {
    setSaved(false);
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      await api.saveSettings({
        logoText: fields.logoText.trim(),
        name: fields.name.trim(),
        role: fields.role.trim(),
        tagline: fields.tagline.trim(),
      });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Hero Section</h2>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm font-semibold text-emerald-400">Saved</span>}
          <Button isLoading={busy}>Save Hero</Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold">
          Logo Text
          <input
            value={fields.logoText}
            onChange={(e) => update("logoText", e.target.value)}
            placeholder="VK"
            required
            className={input}
          />
        </label>

        <label className="grid gap-1.5 text-sm font-semibold">
          Name Title
          <input
            value={fields.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Vivek Kandoliya"
            required
            className={input}
          />
        </label>
      </div>

      <label className="grid gap-1.5 text-sm font-semibold">
        Role
        <input
          value={fields.role}
          onChange={(e) => update("role", e.target.value)}
          placeholder="Full-stack developer"
          required
          className={input}
        />
      </label>

      <label className="grid gap-1.5 text-sm font-semibold">
        Description
        <textarea
          rows={3}
          value={fields.tagline}
          onChange={(e) => update("tagline", e.target.value)}
          placeholder="Short description below your name..."
          required
          className={input}
        />
      </label>
    </form>
  );
}
