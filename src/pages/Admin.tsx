import { useEffect, useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { img } from "../lib/cloudinary";
import type { Achievement, GalleryItem, Project, Settings, Skill } from "../types";

const btn = "rounded-lg border-2 border-ink px-3 py-1 font-semibold hover:bg-sun disabled:opacity-40";
const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5";

function Login({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await api.login(new FormData(e.currentTarget).get("password") as string);
      onDone();
    } catch (err) { setError((err as Error).message); }
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-32 grid max-w-sm gap-4 px-5">
      <h1 className="font-display text-4xl font-extrabold">Admin</h1>
      <input name="password" type="password" placeholder="Password" required autoFocus className={input} />
      {error && <p role="alert" className="font-semibold text-flame">{error}</p>}
      <button className={btn}>Log in</button>
    </form>
  );
}

/* Pattern to copy for projects / achievements / reviews:
   list → create → update → remove → reorder, all via api.* */
function SkillsManager() {
  const [items, setItems] = useState<Skill[]>([]);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [addingGroup, setAddingGroup] = useState<string | null>(null);
  const load = () => api.list<Skill>("skills").then(setItems);
  useEffect(() => { load(); }, []);

  const addSkill = async (group: string, name: string) => {
    await api.create<Skill>("skills", { group: group.trim(), name: name.trim() });
    await load();
  };

  const addNewGroup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await addSkill(f.get("group") as string, f.get("name") as string);
    e.currentTarget.reset();
    setShowNewGroup(false);
  };

  const addToGroup = async (e: FormEvent<HTMLFormElement>, group: string) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    await addSkill(group, f.get("name") as string);
    e.currentTarget.reset();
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
          <button className={btn}>Create Group</button>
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
                <button className={btn}>Add</button>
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
    const created = await api.create<Project>("projects", parseForm(new FormData(e.currentTarget)));
    setItems((prev) => [...prev, created]);
    e.currentTarget.reset();
    setShowNew(false);
    await load();
  };

  const update = async (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const patch = parseForm(new FormData(e.currentTarget));
    await api.update("projects", id, patch);
    setItems((prev) => prev.map((p) => (p._id === id ? { ...p, ...patch } : p)));
    setEditingId(null);
    await load();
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
        <button className={btn}>{p ? "Save" : "Create Project"}</button>
        {onCancel && <button type="button" className={btn} onClick={onCancel}>Cancel</button>}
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
  const load = () => api.list<Achievement>("achievements").then(setItems);
  useEffect(() => { load(); }, []);

  const parseForm = (f: FormData): Omit<Achievement, "_id"> => ({
    year: (f.get("year") as string).trim(),
    title: (f.get("title") as string).trim(),
    detail: (f.get("detail") as string).trim(),
  });

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const created = await api.create<Achievement>("achievements", parseForm(new FormData(e.currentTarget)));
    setItems((prev) => [...prev, created]);
    e.currentTarget.reset();
    setShowNew(false);
    await load();
  };

  const update = async (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const patch = parseForm(new FormData(e.currentTarget));
    await api.update("achievements", id, patch);
    setItems((prev) => prev.map((m) => (m._id === id ? { ...m, ...patch } : m)));
    setEditingId(null);
    await load();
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
        <button className={btn}>{m ? "Save" : "Create Milestone"}</button>
        {onCancel && <button type="button" className={btn} onClick={onCancel}>Cancel</button>}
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
    const next = { ...settings, ...patch };
    setSettings(next);
    await api.saveSettings(next);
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
      <SkillsManager />
      <ProjectsManager />
      <MilestonesManager />
      <GalleryManager />
    </main>
  );
}
