import { useEffect, useState, type FormEvent } from "react";
import { api } from "../../lib/api";
import { Button } from "../../components/Button";
import { Checkbox } from "../../components/Checkbox";
import { Loader } from "../../components/Loader";
import { isWithinSchedule } from "../../components/StatusTags";
import type { LiveSchedule, StatusTag } from "../../types";

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5";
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
    <form onSubmit={submit} className="grid gap-3 rounded-xl border border-ink/50 bg-lilac/40 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Status label (e.g. Open to new projects)"
          required
          className={`${input} flex-1`}
        />
        <Checkbox label="Show" checked={show} onChange={(e) => setShow(e.target.checked)} />
        <Checkbox
          label="Live"
          checked={live}
          disabled={schedule.enabled}
          onChange={(e) => setLive(e.target.checked)}
        />
      </div>

      <div className="grid gap-2 border-t border-ink/50 pt-2">
        <Checkbox
          label="Auto-set Live by schedule"
          checked={schedule.enabled}
          onChange={(e) => setSchedule({ ...schedule, enabled: e.target.checked })}
        />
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
                <Checkbox
                  key={day}
                  label={day}
                  checked={schedule.days.includes(idx)}
                  onChange={() => toggleDay(idx)}
                />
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

export function StatusTagsPage() {
  const [tags, setTags] = useState<StatusTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.content()
      .then((c) => {
        const s = c.settings;
        if (s.statusTags) setTags(s.statusTags);
        else if (s.available) setTags([{ id: "default", label: s.available, show: true, live: true }]);
      })
      .finally(() => setLoading(false));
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
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-2xl font-extrabold">Status Tags</h2>
        <Button type="button" onClick={() => setShowNew((v) => !v)}>
          {showNew ? "Cancel" : "+ New Tag"}
        </Button>
      </div>

      {showNew && <TagForm busy={busy} onSave={create} onCancel={() => setShowNew(false)} />}

      {loading ? <Loader label="Loading status tags..." /> : (
      <ul className="grid gap-2">
        {tags.map((t) => {
          const isLive = t.schedule?.enabled ? isWithinSchedule(t.schedule) : t.live;
          return (
            <li key={t.id} className="grid gap-2 rounded-lg border border-ink/50 px-3 py-2">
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
                  <Checkbox label="Show" checked={t.show} onChange={() => toggleShow(t.id)} />
                  <Button type="button" onClick={() => setEditingId(t.id)}>Edit</Button>
                  <Button type="button" onClick={() => save(tags.filter((x) => x.id !== t.id))}>Delete</Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      )}
    </div>
  );
}
