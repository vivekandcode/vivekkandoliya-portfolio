import { useEffect, useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { img } from "../lib/cloudinary";
import { Button } from "../components/Button";
import { isWithinSchedule } from "../components/StatusTags";
import type { Achievement, GalleryItem, LiveSchedule, Project, Settings, Skill, StatusTag } from "../types";

const btn = "rounded-lg border-2 border-ink px-3 py-1 font-semibold hover:bg-sun disabled:opacity-40";
const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5";

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(new FormData(e.currentTarget).get("password") as string);
      onDone();
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-32 grid max-w-sm gap-4 px-5">
      <h1 className="font-display text-4xl font-extrabold">Admin</h1>
      <input name="password" type="password" placeholder="Password" required autoFocus className={input} />
      {error && <p role="alert" className="font-semibold text-flame">{error}</p>}
      <Button isLoading={busy}>Log in</Button>
    </form>
  );
}

/* Pattern to copy for projects / achievements / reviews:
   list → create → update → remove → reorder, all via api.* */
function SkillsManager() {
  const [items, setItems] = useState<Skill[]>([]);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [addingGroup, setAddingGroup] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Skill>("skills").then(setItems);
  useEffect(() => { load(); }, []);

  const addSkill = async (group: string, name: string) => {
    setBusy(true);
    try {
      await api.create<Skill>("skills", { group: group.trim(), name: name.trim() });
      await load();
    } finally { setBusy(false); }
  };

  const addNewGroup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    await addSkill(f.get("group") as string, f.get("name") as string);
    form.reset();
    setShowNewGroup(false);
  };

  const addToGroup = async (e: FormEvent<HTMLFormElement>, group: string) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    await addSkill(group, f.get("name") as string);
    form.reset();
    setAddingGroup(null);
  };

  const move = async (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setItems(next);
    await api.reorder("skills", next.map((s) => s._id!));
  };

  const groups = Array.from(
    items.reduce((map, skill, index) => {
      const list = map.get(skill.group) ?? [];
      list.push({ skill, index });
      map.set(skill.group, list);
      return map;
    }, new Map<string, { skill: Skill; index: number }[]>()),
  );

  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Skills</h2>
        <button type="button" className={btn} onClick={() => setShowNewGroup((v) => !v)}>
          {showNewGroup ? "Cancel" : "+ New Group"}
        </button>
      </div>

      {showNewGroup && (
        <form onSubmit={addNewGroup} className="flex flex-wrap gap-2 rounded-xl border-2 border-ink bg-paper p-3">
          <input name="group" placeholder="Group name (e.g. Frontend)" required autoFocus className={input} />
          <input name="name" placeholder="First skill" required className={input} />
          <Button isLoading={busy}>Create Group</Button>
        </form>
      )}

      <div className="grid gap-4">
        {groups.map(([group, entries]) => (
          <div key={group} className="grid gap-3 rounded-xl border-2 border-ink bg-paper p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold">{group}</h3>
              <button
                type="button"
                className={btn}
                onClick={() => setAddingGroup((cur) => (cur === group ? null : group))}
              >
                {addingGroup === group ? "Cancel" : "+ Add Skill"}
              </button>
            </div>

            {addingGroup === group && (
              <form onSubmit={(e) => addToGroup(e, group)} className="flex flex-wrap gap-2">
                <input name="name" placeholder={`New skill in ${group}`} required autoFocus className={input} />
                <Button isLoading={busy}>Add</Button>
              </form>
            )}

            <ul className="grid gap-2">
              {entries.map(({ skill: s, index: i }) => (
                <li key={s._id} className="flex items-center gap-2 rounded-lg border border-ink/20 px-3 py-2">
                  <span className="flex-1 font-medium">{s.name}</span>
                  <button className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                  <button className={btn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                  <button className={btn} onClick={async () => { await api.remove("skills", s._id!); load(); }}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function GalleryManager() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<GalleryItem>("gallery").then(setItems);
  useEffect(() => { load(); }, []);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of files) await api.create<GalleryItem>("gallery", { publicId: await api.uploadImage(file), caption: "" });
      await load();
    } finally { setBusy(false); }
  };

  return (
    <section className="grid gap-4">
      <h2 className="font-display text-2xl font-extrabold">Gallery</h2>
      <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => upload(e.target.files)} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((g) => (
          <div key={g._id} className="grid gap-1">
            <img src={img(g.publicId, 300)} alt="" className="aspect-square w-full rounded-lg object-cover" />
            <button className={btn} onClick={async () => { await api.remove("gallery", g._id!); load(); }}>Delete</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProjectsManager() {
  const [items, setItems] = useState<Project[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Project>("projects").then(setItems);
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
    <form onSubmit={onSubmit} className="grid gap-2 rounded-xl border-2 border-ink bg-paper p-4">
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
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="visible" defaultChecked={p ? p.visible !== false : true} />
        Visible on site
      </label>
      <div className="flex gap-2">
        <Button isLoading={busy}>{p ? "Save" : "Create Project"}</Button>
        {onCancel && <Button type="button" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );

  return (
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Projects</h2>
        <button type="button" className={btn} onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Project"}
        </button>
      </div>

      {showNew && renderForm(undefined, create, () => setShowNew(false))}

      <ul className="grid gap-3">
        {items.map((p, i) => (
          <li key={p._id} className="grid gap-2 rounded-xl border-2 border-ink bg-paper p-4">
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
                  <button className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                  <button className={btn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                  <button className={btn} onClick={() => setEditingId(p._id!)}>Edit</button>
                  <button className={btn} onClick={async () => { await api.remove("projects", p._id!); setItems((prev) => prev.filter((x) => x._id !== p._id)); await load(); }}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MilestonesManager() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Achievement>("achievements").then(setItems);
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
    <form onSubmit={onSubmit} className="grid gap-2 rounded-xl border-2 border-ink bg-paper p-4">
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
    <section className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Milestones</h2>
        <button type="button" className={btn} onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Milestone"}
        </button>
      </div>

      {showNew && renderForm(undefined, create, () => setShowNew(false))}

      <ul className="grid gap-3">
        {items.map((m, i) => (
          <li key={m._id} className="grid gap-2 rounded-xl border-2 border-ink bg-paper p-4">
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
                  <button className={btn} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                  <button className={btn} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                  <button className={btn} onClick={() => setEditingId(m._id!)}>Edit</button>
                  <button className={btn} onClick={async () => { await api.remove("achievements", m._id!); setItems((prev) => prev.filter((x) => x._id !== m._id)); await load(); }}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function AnimationSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    api.content().then((c) => setSettings(c.settings));
  }, []);

  if (!settings) return null;

  const keyboardTyping = settings.keyboardTyping !== false;
  const highlightTitleOnType = settings.highlightTitleOnType !== false;

  const update = async (patch: Partial<Settings>) => {
    setSettings({ ...settings, ...patch });
    await api.saveSettings(patch);
  };

  return (
    <section className="grid gap-3 rounded-xl border-2 border-ink bg-paper p-4">
      <h2 className="font-display text-2xl font-extrabold">Animations</h2>
      <label className="flex cursor-pointer items-center gap-3 font-medium">
        <input
          type="checkbox"
          checked={keyboardTyping}
          onChange={(e) => update({ keyboardTyping: e.target.checked })}
        />
        Keyboard type animation
      </label>
      <label className={`flex items-center gap-3 font-medium ${keyboardTyping ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}>
        <input
          type="checkbox"
          checked={highlightTitleOnType}
          disabled={!keyboardTyping}
          onChange={(e) => update({ highlightTitleOnType: e.target.checked })}
        />
        Highlight title text on type animation
      </label>
    </section>
  );
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_SCHEDULE: LiveSchedule = { enabled: false, start: "09:00", end: "18:00", days: [1, 2, 3, 4, 5] };

function TagForm({
  initial,
  busy,
  onSave,
  onCancel,
}: {
  initial?: StatusTag;
  busy: boolean;
  onSave: (tag: Omit<StatusTag, "id">) => Promise<void>;
  onCancel?: () => void;
}) {
  const [label, setLabel] = useState(initial?.label ?? "");
  const [show, setShow] = useState(initial?.show ?? true);
  const [live, setLive] = useState(initial?.live ?? true);
  const [schedule, setSchedule] = useState<LiveSchedule>(initial?.schedule ?? DEFAULT_SCHEDULE);

  const toggleDay = (day: number) => {
    const days = schedule.days.includes(day)
      ? schedule.days.filter((d) => d !== day)
      : [...schedule.days, day].sort();
    setSchedule({ ...schedule, days });
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;
    await onSave({ label: trimmed, show, live, schedule });
    if (!initial) {
      setLabel("");
      setShow(true);
      setLive(true);
      setSchedule(DEFAULT_SCHEDULE);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-xl border border-ink/25 bg-lilac/40 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Status label (e.g. Open to new projects)"
          required
          className={`${input} flex-1`}
        />
        <label className="flex cursor-pointer items-center gap-1.5 text-sm font-medium">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Show
        </label>
        <label className={`flex items-center gap-1.5 text-sm font-medium ${schedule.enabled ? "opacity-50" : "cursor-pointer"}`}>
          <input
            type="checkbox"
            checked={live}
            disabled={schedule.enabled}
            onChange={(e) => setLive(e.target.checked)}
          />
          Live
        </label>
      </div>

      <div className="grid gap-2 border-t border-ink/15 pt-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={schedule.enabled}
            onChange={(e) => setSchedule({ ...schedule, enabled: e.target.checked })}
          />
          Auto-set Live by schedule
        </label>
        {schedule.enabled && (
          <div className="grid gap-2 pl-1">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                Start
                <input
                  type="time"
                  value={schedule.start}
                  onChange={(e) => setSchedule({ ...schedule, start: e.target.value })}
                  className={input}
                />
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                End
                <input
                  type="time"
                  value={schedule.end}
                  onChange={(e) => setSchedule({ ...schedule, end: e.target.value })}
                  className={input}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              {WEEKDAYS.map((day, idx) => (
                <label key={day} className="flex cursor-pointer items-center gap-1.5 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={schedule.days.includes(idx)}
                    onChange={() => toggleDay(idx)}
                  />
                  {day}
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button isLoading={busy}>{initial ? "Save" : "Add Tag"}</Button>
        {onCancel && <Button type="button" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

function StatusTagsManager() {
  const [tags, setTags] = useState<StatusTag[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.content().then((c) => {
      const s = c.settings;
      if (s.statusTags) setTags(s.statusTags);
      else if (s.available) setTags([{ id: "default", label: s.available, show: true, live: true }]);
    });
  }, []);

  const save = async (next: StatusTag[]) => {
    setBusy(true);
    try {
      setTags(next);
      await api.saveSettings({ statusTags: next });
    } finally { setBusy(false); }
  };

  const create = async (data: Omit<StatusTag, "id">) => {
    await save([...tags, { id: crypto.randomUUID(), ...data }]);
    setShowNew(false);
  };

  const update = async (id: string, data: Omit<StatusTag, "id">) => {
    await save(tags.map((t) => (t.id === id ? { ...t, ...data } : t)));
    setEditingId(null);
  };

  const toggleShow = (id: string) =>
    save(tags.map((t) => (t.id === id ? { ...t, show: !t.show } : t)));

  return (
    <section className="grid gap-4 rounded-xl border-2 border-ink bg-paper p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Status Tags</h2>
        <button type="button" className={btn} onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Tag"}
        </button>
      </div>

      {showNew && <TagForm busy={busy} onSave={create} onCancel={() => setShowNew(false)} />}

      <ul className="grid gap-2">
        {tags.map((t) => {
          const isLive = t.schedule?.enabled ? isWithinSchedule(t.schedule) : t.live;
          return (
            <li key={t.id} className="grid gap-2 rounded-lg border border-ink/20 px-3 py-2">
              {editingId === t.id ? (
                <TagForm
                  initial={t}
                  busy={busy}
                  onSave={(data) => update(t.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`size-2.5 rounded-full ${
                      isLive ? "animate-pulse bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" : "bg-white"
                    }`}
                  />
                  <div className="flex-1">
                    <span className={`font-medium ${t.show ? "" : "opacity-50 line-through"}`}>{t.label}</span>
                    {t.schedule?.enabled && (
                      <p className="text-xs opacity-60">
                        Scheduled: {t.schedule.start}–{t.schedule.end} ({t.schedule.days.map((d) => WEEKDAYS[d]).join(", ")})
                      </p>
                    )}
                  </div>
                  <label className="flex cursor-pointer items-center gap-1.5 text-sm font-medium">
                    <input type="checkbox" checked={t.show} onChange={() => toggleShow(t.id)} />
                    Show
                  </label>
                  <button className={btn} onClick={() => setEditingId(t.id)}>Edit</button>
                  <button className={btn} onClick={() => save(tags.filter((x) => x.id !== t.id))}>Delete</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Admin() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  useEffect(() => { api.me().then((r) => setState(r.admin ? "in" : "out")).catch(() => setState("out")); }, []);

  if (state === "loading") return null;
  if (state === "out") return <Login onDone={() => setState("in")} />;

  return (
    <main className="mx-auto grid max-w-3xl gap-12 px-5 py-10">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-4xl font-extrabold">Admin</h1>
        <span className="flex gap-2">
          <a href="/" className={btn}>View site</a>
          <button className={btn} onClick={async () => { await api.logout(); setState("out"); }}>Log out</button>
        </span>
      </header>
      <AnimationSettings />
      <StatusTagsManager />
      <SkillsManager />
      <ProjectsManager />
      <MilestonesManager />
      <GalleryManager />
    </main>
  );
}
