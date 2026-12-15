import { useState, type ReactNode } from "react";
import { Button } from "./Button";

interface CollapsibleSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function CollapsibleSection({ title, defaultOpen = false, children }: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="rounded-xl border border-ink/50 bg-paper">
      <Button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-xl border-0 px-4 py-3.5 text-left hover:bg-sun/60"
      >
        <span className="font-display text-xl font-extrabold">{title}</span>
        <span className={`text-sm transition-transform duration-200 ${open ? "rotate-90" : ""}`}>▶</span>
      </Button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <div className="border-t border-ink/50 p-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
