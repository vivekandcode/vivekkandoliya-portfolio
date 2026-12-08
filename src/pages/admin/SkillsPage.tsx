import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import type { Skill } from "../../types";

const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5";

export function SkillsPage() {
  const [items, setItems] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [addingGroup, setAddingGroup] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Skill>("skills").then(setItems).finally(() => setLoading(false));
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
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Skills</h2>
        <Button type="button" onClick={() => setShowNewGroup((v) => !v)}>
          {showNewGroup ? "Cancel" : "+ New Group"}
        </Button>
      </div>

      <SectionTitleField settingKey="skillsTitle" fallback="What I work with" />

      {showNewGroup && (
        <form onSubmit={addNewGroup} className="flex flex-wrap gap-2 rounded-xl border border-ink/25 bg-lilac/40 p-3">
          <input name="group" placeholder="Group name (e.g. Frontend)" required autoFocus className={input} />
          <input name="name" placeholder="First skill" required className={input} />
          <Button isLoading={busy}>Create Group</Button>
        </form>
      )}

      {loading ? <Loader label="Loading skills..." /> : (
      <div className="grid gap-4">
        {groups.map(([group, entries]) => (
          <div key={group} className="grid gap-3 rounded-xl border border-ink/25 bg-lilac/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold">{group}</h3>
              <Button
                type="button"
                onClick={() => setAddingGroup((cur) => (cur === group ? null : group))}
              >
                {addingGroup === group ? "Cancel" : "+ Add Skill"}
              </Button>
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
                  <Button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">↑</Button>
                  <Button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move down">↓</Button>
                  <Button type="button" onClick={async () => { await api.remove("skills", s._id!); load(); }}>Delete</Button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
