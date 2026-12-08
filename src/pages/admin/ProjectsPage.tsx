import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Checkbox } from "../../components/Checkbox";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import type { Project } from "../../types";

const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5";

export function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Project>("projects").then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const parseForm = (f: FormData): Omit<Project, "_id"> => ({
    title: (f.get("title") as string).trim(),
    year: (f.get("year") as string).trim(),
    blurb: (f.get("blurb") as string).trim(),
    tech: (f.get("tech") as string).split(",").map((t) => t.trim()).filter(Boolean),
    live: (f.get("live") as string).trim() || undefined,
    repo: (f.get("repo") as string).trim() || undefined,
    visible: f.get("visible") === "on",
  });

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const created = await api.create<Project>("projects", parseForm(new FormData(form)));
      setItems((prev) => [...prev, created]);
      form.reset();
      setShowNew(false);
      await load();
    } finally { setBusy(false); }
  };

  const update = async (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    setBusy(true);
    try {
      const patch = parseForm(new FormData(e.currentTarget));
      await api.update("projects", id, patch);
      setItems((prev) => prev.map((p) => (p._id === id ? { ...p, ...patch } : p)));
      setEditingId(null);
      await load();
    } finally { setBusy(false); }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    await api.reorder("projects", next.map((p) => p._id!));
  };

  const renderForm = (p?: Project, onSubmit?: (e: FormEvent<HTMLFormElement>) => void, onCancel?: () => void) => (
    <form onSubmit={onSubmit} className="grid gap-2 rounded-xl border border-ink/25 bg-lilac/40 p-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <input name="title" defaultValue={p?.title} placeholder="Title" required className={input} />
        <input name="year" defaultValue={p?.year} placeholder="Year (e.g. 2025)" required className={input} />
      </div>
      <textarea name="blurb" defaultValue={p?.blurb} placeholder="Short description" required rows={2} className={input} />
      <input name="tech" defaultValue={p?.tech.join(", ")} placeholder="Tech (comma-separated, e.g. React, TypeScript)" className={input} />
      <div className="grid gap-2 sm:grid-cols-2">
        <input name="live" defaultValue={p?.live} placeholder="Live URL (optional)" className={input} />
        <input name="repo" defaultValue={p?.repo} placeholder="Repo URL (optional)" className={input} />
      </div>
      <Checkbox name="visible" label="Visible on site" defaultChecked={p ? p.visible !== false : true} />
      <div className="flex gap-2">
        <Button isLoading={busy}>{p ? "Save" : "Create Project"}</Button>
        {onCancel && <Button type="button" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Projects</h2>
        <Button type="button" onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Project"}
        </Button>
      </div>

      <SectionTitleField settingKey="projectsTitle" fallback="Things I've built" />

      {showNew && renderForm(undefined, create, () => setShowNew(false))}

      {loading ? <Loader label="Loading projects..." /> : (
      <ul className="grid gap-3">
        {items.map((p, i) => (
          <li key={p._id} className="grid gap-2 rounded-xl border border-ink/25 bg-lilac/30 p-4">
            {editingId === p._id ? (
              renderForm(p, (e) => update(e, p._id!), () => setEditingId(null))
            ) : (
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="grid gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold">{p.title}</span>
                    <span className="text-sm opacity-60">{p.year}</span>
                    {p.visible === false && <span className="text-xs opacity-60">(hidden)</span>}
                  </div>
                  <p className="text-sm opacity-80">{p.blurb}</p>
                  {p.tech.length > 0 && <p className="text-xs opacity-60">{p.tech.join(" · ")}</p>}
                </div>
                <div className="flex gap-2">
                  <Button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                  <Button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
                  <Button type="button" onClick={() => setEditingId(p._id!)}>Edit</Button>
                  <Button type="button" onClick={async () => { await api.remove("projects", p._id!); setItems((prev) => prev.filter((x) => x._id !== p._id)); await load(); }}>Delete</Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      )}
    </div>
  );
}
