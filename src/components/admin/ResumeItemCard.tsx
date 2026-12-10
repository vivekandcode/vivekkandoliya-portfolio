import { useState } from "react";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { ResumePreview } from "../ResumePreview";
import type { ResumeItem } from "../../types";

interface ResumeItemCardProps {
  item: ResumeItem;
  index: number;
  total: number;
  onUpdateLabel: (id: string, label: string) => Promise<void>;
  onToggleVisible: (id: string, visible: boolean) => Promise<void>;
  onMove: (index: number, dir: -1 | 1) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const input = "w-full rounded-lg border-2 border-ink bg-paper px-2.5 py-1 text-sm font-semibold";

/** Google Drive-style admin card for managing a single resume file. */
export function ResumeItemCard({
  item,
  index,
  total,
  onUpdateLabel,
  onToggleVisible,
  onMove,
  onDelete,
}: ResumeItemCardProps) {
  const [label, setLabel] = useState(item.label);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dirty = label.trim() !== item.label;

  const saveLabel = async () => {
    const trimmed = label.trim();
    if (!trimmed || trimmed === item.label) {
      setLabel(item.label);
      return;
    }
    setSaving(true);
    try {
      await onUpdateLabel(item._id!, trimmed);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(item._id!);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <li className="group flex flex-col overflow-hidden rounded-xl border-2 border-ink/30 bg-lilac/30 transition hover:border-ink">
      <a href={item.url} target="_blank" rel="noopener noreferrer" title={`Open ${item.fileName}`}>
        <ResumePreview
          url={item.url}
          fileName={item.fileName}
          publicId={item.publicId}
          resourceType={item.resourceType}
          mode="thumbnail"
        />
      </a>

      <div className="grid flex-1 gap-2.5 p-3">
        <div className="flex items-center gap-1.5">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                saveLabel();
              }
            }}
            aria-label="Resume label"
            className={input}
          />
          {dirty && (
            <Button type="button" isLoading={saving} onClick={saveLabel} className="shrink-0 text-xs">
              Save
            </Button>
          )}
        </div>

        <p className="truncate text-xs opacity-60" title={item.fileName}>
          {item.fileName}
        </p>

        <Checkbox
          label="Show on site"
          checked={item.visible !== false}
          disabled={deleting}
          onChange={(e) => onToggleVisible(item._id!, e.target.checked)}
        />

        <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 border-t border-ink/15 pt-2.5">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              disabled={index === 0 || deleting}
              onClick={() => onMove(index, -1)}
              aria-label="Move left"
              className="w-9 px-0"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
              </svg>
            </Button>
            <Button
              type="button"
              disabled={index === total - 1 || deleting}
              onClick={() => onMove(index, 1)}
              aria-label="Move right"
              className="w-9 px-0"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
              </svg>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center rounded-lg border-2 border-ink px-3 text-xs font-semibold transition hover:bg-sun"
            >
              Open
            </a>
            <Button
              type="button"
              isLoading={deleting}
              onClick={handleDelete}
              className="text-xs"
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    </li>
  );
}

