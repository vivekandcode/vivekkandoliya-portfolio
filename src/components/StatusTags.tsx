import { useEffect, useState } from "react";
import type { LiveSchedule, StatusTag } from "../types";

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function isWithinSchedule(schedule: LiveSchedule, now = new Date()): boolean {
  if (!schedule.days.includes(now.getDay())) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(schedule.start);
  const end = toMinutes(schedule.end);
  return start <= end ? current >= start && current <= end : current >= start || current <= end;
}

export function StatusTags({ tags }: { tags: StatusTag[] }) {
  const [now, setNow] = useState(() => new Date());
  const hasScheduled = tags.some((t) => t.show && t.schedule?.enabled);

  useEffect(() => {
    if (!hasScheduled) return;
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, [hasScheduled]);

  const visible = tags.filter((t) => t.show);
  if (!visible.length) return null;

  return (
    <div className="flex flex-wrap gap-2.5">
      {visible.map((t) => {
        const isLive = t.schedule?.enabled ? isWithinSchedule(t.schedule, now) : t.live;
        return (
          <span
            key={t.id}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 font-medium text-lilac"
          >
            <span
              className={`size-2.5 rounded-full ${
                isLive ? "animate-pulse bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" : "bg-white"
              }`}
            />
            {t.label}
          </span>
        );
      })}
    </div>
  );
}
