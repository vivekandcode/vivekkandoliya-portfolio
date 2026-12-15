import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Checkbox } from "../../components/Checkbox";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import { SkillPicker } from "../../components/admin/SkillPicker";
import { RepoListField } from "../../components/admin/RepoListField";
import type { Project, ProjectRepo, Skill } from "../../types";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

interface ProjectFormProps {
  project?: Project;
  skills: Skill[];
  busy: boolean;
  onSubmit: (data: Omit<Project, "_id">) => Promise<void>;
  onCancel?: () => void;
}

function ProjectForm({ project, skills, busy, onSubmit, onCancel }: ProjectFormProps) {
  const [tech, setTech] = useState<string[]>(project?.tech ?? []);
  const [repos, setRepos] = useState<ProjectRepo[]>(() =>
    project?.repos?.length
      ? project.repos
      : project?.repo
        ? [{ label: "GitHub", url: project.repo }]
        : [],
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const cleanedRepos = repos
      .map((r) => ({ label: r.label.trim() || "GitHub", url: r.url.trim() }))
      .filter((r) => r.url);

    await onSubmit({
      title: (f.get("title") as string).trim(),
      year: (f.get("year") as string).trim(),
      blurb: (f.get("blurb") as string).trim(),
      tech,
      live: (f.get("live") as string).trim() || undefined,
      repo: cleanedRepos[0]?.url || undefined,
      repos: cleanedRepos,
      visible: f.get("visible") === "on",
    });
    if (!project) {
      e.currentTarget.reset();
      setTech([]);
      setRepos([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-2.5 rounded-xl border border-ink/50 bg-lilac/40 p-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <input name="title" defaultValue={project?.title} placeholder="Title" required className={input} />
        <input name="year" defaultValue={project?.year} placeholder="Year (e.g. 2025)" required className={input} />
      </div>
      <textarea name="blurb" defaultValue={project?.blurb} placeholder="Description (supports Markdown: **bold**, lists, links, code)" required rows={5} className={input} />
      <SkillPicker skills={skills} value={tech} onChange={setTech} />
      <input name="live" defaultValue={project?.live} placeholder="Live URL (optional)" className={input} />
      <RepoListField value={repos} onChange={setRepos} />
      <Checkbox name="visible" label="Visible on site" defaultChecked={project ? project.visible !== false : true} />
      <div className="flex gap-2">
        <Button isLoading={busy}>{project ? "Save" : "Create Project"}</Button>
        {onCancel && <Button type="button" disabled={busy} onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

export function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () =>
    Promise.all([api.list<Project>("projects"), api.list<Skill>("skills")])
      .then(([p, s]) => {
        setItems(p);
        setSkills(s);
      })
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const create = async (data: Omit<Project, "_id">) => {
    setBusy(true);
    try {
      const created = await api.create<Project>("projects", data);
      setItems((prev) => [...prev, created]);
      setShowNew(false);
      await load();
    } finally { setBusy(false); }
  };

  const update = async (id: string, patch: Omit<Project, "_id">) => {
    setBusy(true);
    try {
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

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Projects</h2>
        <Button type="button" onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Project"}
        </Button>
      </div>

      <SectionTitleField settingKey="projectsTitle" fallback="Things I've built" />

      {showNew && (
        <ProjectForm skills={skills} busy={busy} onSubmit={create} onCancel={() => setShowNew(false)} />
      )}

      {loading ? <Loader label="Loading projects..." /> : (
      <ul className="grid gap-3">
        {items.map((p, i) => (
          <li key={p._id} className="grid gap-2 rounded-xl border border-ink/50 bg-lilac/30 p-4">
            {editingId === p._id ? (
              <ProjectForm
                project={p}
                skills={skills}
                busy={busy}
                onSubmit={(patch) => update(p._id!, patch)}
                onCancel={() => setEditingId(null)}
              />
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
