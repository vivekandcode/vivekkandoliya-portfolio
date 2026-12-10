import { useState } from "react";
import type { Skill } from "../../types";
import { Button } from "../Button";

interface SkillPickerProps {
  skills: Skill[];
  value: string[];
  onChange: (next: string[]) => void;
}

const input = "rounded-lg border-2 border-ink bg-paper px-3 py-1.5 text-sm";

/** Multi-select skill picker for project tech stacks, preserving any custom/legacy tags. */
export function SkillPicker({ skills, value, onChange }: SkillPickerProps) {
  const [custom, setCustom] = useState("");
  const selectedSet = new Set(value.map((v) => v.toLowerCase()));
  const skillNamesSet = new Set(skills.map((s) => s.name.toLowerCase()));
  const extraTags = value.filter((v) => !skillNamesSet.has(v.toLowerCase()));

  const toggle = (name: string) => {
    const lower = name.toLowerCase();
    if (selectedSet.has(lower)) {
      onChange(value.filter((v) => v.toLowerCase() !== lower));
    } else {
      onChange([...value, name]);
    }
  };

  const addCustom = () => {
    const trimmed = custom.trim();
    if (!trimmed || selectedSet.has(trimmed.toLowerCase())) {
      setCustom("");
      return;
    }
    onChange([...value, trimmed]);
    setCustom("");
  };

  return (
    <div className="grid gap-2.5 rounded-xl border border-ink/25 bg-paper/60 p-3">
      <span className="text-xs font-semibold opacity-75">Tech Stack (select from Skills)</span>

      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => {
            const active = selectedSet.has(s.name.toLowerCase());
            return (
              <button
                key={s._id ?? s.name}
                type="button"
                onClick={() => toggle(s.name)}
                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 text-xs font-semibold transition ${
                  active
                    ? "border-flame bg-sun text-flame shadow-[0_0_10px_rgba(56,189,248,0.25)]"
                    : "border-ink/30 bg-paper hover:border-ink"
                }`}
              >
                {s.iconUrl && <img src={s.iconUrl} alt="" className="size-4 shrink-0 object-contain" />}
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs opacity-60">No skills added yet. Add skills first or add custom tech below.</p>
      )}

      {extraTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] opacity-60">Other:</span>
          {extraTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggle(tag)}
              title="Click to remove"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border-2 border-flame bg-sun px-2.5 text-xs font-semibold text-flame"
            >
              <span>{tag}</span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Optional custom tech..."
          className={`${input} min-w-[180px] flex-1`}
        />
        <Button type="button" onClick={addCustom} className="text-xs">
          + Add
        </Button>
      </div>
    </div>
  );
}

