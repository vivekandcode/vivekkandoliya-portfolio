import { useEffect, useState } from "react";

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

const KEY_NEONS = [
  {
    base: "border-sky-400/50 text-sky-300/80 shadow-[0_0_10px_rgba(56,189,248,0.25)] hover:border-sky-300 hover:text-sky-200 hover:shadow-[0_0_22px_rgba(56,189,248,0.85)]",
    active: "scale-95 border-sky-300 text-sky-200 brightness-150 shadow-[0_0_24px_rgba(56,189,248,0.9)]",
  },
  {
    base: "border-purple-400/50 text-purple-300/80 shadow-[0_0_10px_rgba(192,132,252,0.25)] hover:border-purple-300 hover:text-purple-200 hover:shadow-[0_0_22px_rgba(192,132,252,0.85)]",
    active: "scale-95 border-purple-300 text-purple-200 brightness-150 shadow-[0_0_24px_rgba(192,132,252,0.9)]",
  },
  {
    base: "border-pink-400/50 text-pink-300/80 shadow-[0_0_10px_rgba(244,114,182,0.25)] hover:border-pink-300 hover:text-pink-200 hover:shadow-[0_0_22px_rgba(244,114,182,0.85)]",
    active: "scale-95 border-pink-300 text-pink-200 brightness-150 shadow-[0_0_24px_rgba(244,114,182,0.9)]",
  },
  {
    base: "border-emerald-400/50 text-emerald-300/80 shadow-[0_0_10px_rgba(52,211,153,0.25)] hover:border-emerald-300 hover:text-emerald-200 hover:shadow-[0_0_22px_rgba(52,211,153,0.85)]",
    active: "scale-95 border-emerald-300 text-emerald-200 brightness-150 shadow-[0_0_24px_rgba(52,211,153,0.9)]",
  },
];

export function KeyboardBackdrop({ text = "vivek kandoliya", activeChar: controlledChar }: { text?: string; activeChar?: string }) {
  const sequence = text.toUpperCase().replace(/[^A-Z ]/g, "");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (controlledChar !== undefined || !sequence.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStep((s) => (s + 1) % sequence.length), 500);
    return () => clearInterval(id);
  }, [controlledChar, sequence]);

  const activeChar = (controlledChar ?? sequence[step] ?? "").toUpperCase();

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-14 flex scale-125 select-none flex-col items-center gap-2 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)] md:top-24 md:scale-150 md:gap-3"
    >
      {KEYBOARD_ROWS.map((row, rIdx) => (
        <div key={rIdx} className="flex gap-2 md:gap-3" style={{ marginLeft: `${rIdx * 22}px` }}>
          {row.map((key, kIdx) => {
            const neon = KEY_NEONS[(rIdx * 3 + kIdx) % KEY_NEONS.length];
            const isActive = activeChar === key;
            return (
              <span
                key={key}
                className={`flex size-11 items-center justify-center rounded-xl border bg-slate-950/80 font-mono text-sm font-bold transition-all duration-100 hover:brightness-150 md:size-16 md:text-base ${
                  neon.base
                } ${isActive ? neon.active : ""}`}
              >
                {key}
              </span>
            );
          })}
        </div>
      ))}
      <div className="mt-0.5 flex justify-center">
        <span
          className={`flex h-11 w-60 items-center justify-center rounded-xl border bg-slate-950/80 font-mono text-xs tracking-widest transition-all duration-100 hover:border-sky-300 hover:text-sky-200 hover:brightness-150 hover:shadow-[0_0_22px_rgba(56,189,248,0.85)] md:h-14 md:w-96 ${
            activeChar === " "
              ? "scale-95 border-sky-300 text-sky-200 brightness-150 shadow-[0_0_24px_rgba(56,189,248,0.9)]"
              : "border-sky-400/40 text-sky-300/60 shadow-[0_0_12px_rgba(56,189,248,0.2)]"
          }`}
        >
          SPACE
        </span>
      </div>
    </div>
  );
}
