import { useEffect, useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { Button } from "./Button";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

interface SectionTitleFieldProps {
  settingKey: "skillsTitle" | "projectsTitle" | "achievementsTitle" | "resumeTitle";
  fallback: string;
}

export function SectionTitleField({ settingKey, fallback }: SectionTitleFieldProps) {
  const [title, setTitle] = useState(fallback);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.content().then((c) => {
      const val = c.settings[settingKey];
      if (val) setTitle(val);
    });
  }, [settingKey]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setSaved(false);
    try {
      await api.saveSettings({ [settingKey]: title.trim() || fallback });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/50 bg-lilac/30 p-3">
      <label className="text-sm font-semibold">Section Title</label>
      <input
        value={title}
        onChange={(e) => { setSaved(false); setTitle(e.target.value); }}
        placeholder={fallback}
        required
        className={`${input} min-w-[200px] flex-1`}
      />
      {saved && <span className="text-xs font-semibold text-emerald-400">Saved</span>}
      <Button isLoading={busy}>Save Title</Button>
    </form>
  );
}
