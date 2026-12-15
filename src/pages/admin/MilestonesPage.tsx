import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import type { Achievement } from "../../types";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

export function MilestonesPage() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Achievement>("achievements").then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const parseForm = (f: FormData): Omit<Achievement, "_id"> => ({
    year: (f.get("year") as string).trim(),
    title: (f.get("title") as string).trim(),
    detail: (f.get("detail") as string).trim(),
  });

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const created = await api.create<Achievement>("achievements", parseForm(new FormData(form)));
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
      await api.update("achievements", id, patch);
      setItems((prev) => prev.map((m) => (m._id === id ? { ...m, ...patch } : m)));
      setEditingId(null);
      await load();
    } finally { setBusy(false); }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    await api.reorder("achievements", next.map((m) => m._id!));
  };

  const renderForm = (m?: Achievement, onSubmit?: (e: FormEvent<HTMLFormElement>) => void, onCancel?: () => void) => (
    <form onSubmit={onSubmit} className="grid gap-2 rounded-xl border border-ink/50 bg-lilac/40 p-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <input name="year" defaultValue={m?.year} placeholder="Year (e.g. 2025)" required className={input} />
        <input name="title" defaultValue={m?.title} placeholder="Title" required className={input} />
      </div>
      <textarea name="detail" defaultValue={m?.detail} placeholder="Description" required rows={2} className={input} />
      <div className="flex gap-2">
        <Button isLoading={busy}>{m ? "Save" : "Create Milestone"}</Button>
        {onCancel && <Button type="button" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Milestones</h2>
        <Button type="button" onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Milestone"}
        </Button>
      </div>

      <SectionTitleField settingKey="achievementsTitle" fallback="Wins and milestones" />

      {showNew && renderForm(undefined, create, () => setShowNew(false))}

      {loading ? <Loader label="Loading milestones..." /> : (
      <ul className="grid gap-3">
        {items.map((m, i) => (
          <li key={m._id} className="grid gap-2 rounded-xl border border-ink/50 bg-lilac/30 p-4">
            {editingId === m._id ? (
              renderForm(m, (e) => update(e, m._id!), () => setEditingId(null))
            ) : (
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="grid gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold opacity-60">{m.year}</span>
                    <span className="font-display text-lg font-bold">{m.title}</span>
                  </div>
                  <p className="text-sm opacity-80">{m.detail}</p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                  <Button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
                  <Button type="button" onClick={() => setEditingId(m._id!)}>Edit</Button>
                  <Button type="button" onClick={async () => { await api.remove("achievements", m._id!); setItems((prev) => prev.filter((x) => x._id !== m._id)); await load(); }}>Delete</Button>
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
