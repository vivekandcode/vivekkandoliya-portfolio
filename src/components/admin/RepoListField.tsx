import type { ProjectRepo } from "../../types";
import { Button } from "../Button";

interface RepoListFieldProps {
  value: ProjectRepo[];
  onChange: (next: ProjectRepo[]) => void;
}

const input = "rounded-lg border border-ink/50 bg-paper px-3 py-1.5 text-sm";

/** Reusable admin field for managing one or more labeled GitHub repository links. */
export function RepoListField({ value, onChange }: RepoListFieldProps) {
  const add = () => onChange([...value, { label: "", url: "" }]);

  const update = (index: number, field: keyof ProjectRepo, val: string) =>
    onChange(value.map((item, i) => (i === index ? { ...item, [field]: val } : item)));

  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  return (
    <div className="grid gap-2.5 rounded-xl border border-ink/50 bg-paper/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold opacity-75">GitHub Repositories</span>
        <Button type="button" onClick={add} className="text-xs">
          + Add Repo
        </Button>
      </div>

      {value.length === 0 ? (
        <p className="text-xs opacity-60">No GitHub links added.</p>
      ) : (
        <div className="grid gap-2">
          {value.map((item, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                value={item.label}
                onChange={(e) => update(idx, "label", e.target.value)}
                placeholder="Label (e.g. Frontend)"
                aria-label={`Repo ${idx + 1} label`}
                className={`${input} w-40`}
              />
              <input
                type="url"
                value={item.url}
                onChange={(e) => update(idx, "url", e.target.value)}
                placeholder="https://github.com/..."
                aria-label={`Repo ${idx + 1} URL`}
                className={`${input} min-w-[200px] flex-1`}
              />
              <Button type="button" onClick={() => remove(idx)} className="text-xs">
                Delete
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

