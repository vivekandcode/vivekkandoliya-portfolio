import { useEffect, useRef, type CSSProperties } from "react";
import { useTypewriter } from "../lib/useTypewriter";

export function BouncyName({ text, activeIndex }: { text: string; activeIndex?: number }) {
  const displayed = useTypewriter(text);
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const letters = [...ref.current.querySelectorAll<HTMLElement>(".ch")];
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() =>
        letters.forEach((l) => {
          const r = l.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX;
          const dy = r.top + r.height / 2 - e.clientY;
          const d = Math.hypot(dx, dy) || 1;
          const f = Math.max(0, 1 - d / 170);
          l.style.transform = f ? `translate(${(dx / d) * f * 56}px, ${(dy / d) * f * 56}px) rotate(${(dx / d) * f * 28}deg)` : "";
        }),
      );
    };
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  let i = 0;
  return (
    <h1 ref={ref} aria-label={text} className="min-h-[1em] font-display font-extrabold leading-[0.9] tracking-tighter text-[clamp(3.5rem,14vw,11.5rem)]">
      {displayed.split(" ").map((word, w) => (
        <span key={w} aria-hidden className="mr-[0.22em] inline-block whitespace-nowrap">
          {[...word].map((c) => {
            const idx = i++;
            return (
              <span
                key={idx}
                className={`ch ${activeIndex === idx ? "ch-active" : ""}`}
                style={{ "--i": idx } as CSSProperties}
              >
                {c}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}
