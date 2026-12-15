import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { resizeIconFile } from "../../lib/imageResize";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import { SectionTitleField } from "../../components/SectionTitleField";
import { SkillIconControl } from "../../components/admin/SkillIconControl";
import type { Skill } from "../../types";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";

export function SkillsPage() {
  const [items, setItems] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [addingGroup, setAddingGroup] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.list<Skill>("skills").then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const addSkill = async (group: string, name: string, iconFile?: File | null) => {
    setBusy(true);
    try {
      let iconUrl: string | undefined;
      let iconPublicId: string | undefined;
      if (iconFile && iconFile.size > 0) {
        const small = await resizeIconFile(iconFile, 96);
        const uploaded = await api.uploadFile(small);
        iconUrl = uploaded.url;
        iconPublicId = uploaded.publicId;
      }
      await api.create<Skill>("skills", {
        group: group.trim(),
        name: name.trim(),
        ...(iconUrl ? { iconUrl, iconPublicId } : {}),
      });
      await load();
    } finally { setBusy(false); }
  };

  const addNewGroup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    await addSkill(f.get("group") as string, f.get("name") as string, f.get("icon") as File | null);
    form.reset();
    setShowNewGroup(false);
  };

  const addToGroup = async (e: FormEvent<HTMLFormElement>, group: string) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    await addSkill(group, f.get("name") as string, f.get("icon") as File | null);
    form.reset();
    setAddingGroup(null);
  };

  const updateIcon = async (id: string, patch: { iconUrl: string; iconPublicId: string }) => {
    await api.update("skills", id, patch);
    setItems((prev) => prev.map((s) => (s._id === id ? { ...s, ...patch } : s)));
  };

  const move = async (entries: { skill: Skill; index: number }[], entryIndex: number, dir: -1 | 1) => {
    const target = entries[entryIndex + dir];
    if (!target) return;
    const from = entries[entryIndex].index;
    const to = target.index;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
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
        <form onSubmit={addNewGroup} className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/50 bg-lilac/40 p-3">
          <input name="group" placeholder="Group name (e.g. Frontend)" required autoFocus className={input} />
          <input name="name" placeholder="First skill" required className={input} />
          <input name="icon" type="file" accept="image/*" aria-label="Skill icon (optional)" className="text-xs" />
          <Button isLoading={busy}>Create Group</Button>
        </form>
      )}

      {loading ? <Loader label="Loading skills..." /> : (
      <div className="grid gap-4">
        {groups.map(([group, entries]) => (
          <div key={group} className="grid gap-3 rounded-xl border border-ink/50 bg-lilac/30 p-4">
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
              <form onSubmit={(e) => addToGroup(e, group)} className="flex flex-wrap items-center gap-2">
                <input name="name" placeholder={`New skill in ${group}`} required autoFocus className={input} />
                <input name="icon" type="file" accept="image/*" aria-label="Skill icon (optional)" className="text-xs" />
                <Button isLoading={busy}>Add</Button>
              </form>
            )}

            <ul className="grid gap-2">
              {entries.map(({ skill: s }, entryIndex) => (
                <li key={s._id} className="flex flex-wrap items-center gap-2 rounded-lg border border-ink/50 px-3 py-2">
                  <SkillIconControl
                    iconUrl={s.iconUrl}
                    onUploaded={(res) => updateIcon(s._id!, res)}
                    onRemove={() => updateIcon(s._id!, { iconUrl: "", iconPublicId: "" })}
                  />
                  <span className="min-w-[100px] flex-1 font-medium">{s.name}</span>
                  <div className="flex items-center gap-2">
                    <Button type="button" disabled={entryIndex === 0} onClick={() => move(entries, entryIndex, -1)} aria-label="Move up">↑</Button>
                    <Button type="button" disabled={entryIndex === entries.length - 1} onClick={() => move(entries, entryIndex, 1)} aria-label="Move down">↓</Button>
                    <Button type="button" onClick={async () => { await api.remove("skills", s._id!); load(); }}>Delete</Button>
                  </div>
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
