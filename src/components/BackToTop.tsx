import { useEffect, useState } from "react";

const STREAKS = [
  { left: "10%", h: "h-3", delay: "0.02s", dur: "0.28s" },
  { left: "26%", h: "h-6", delay: "0.17s", dur: "0.34s" },
  { left: "44%", h: "h-4", delay: "0.08s", dur: "0.25s" },
  { left: "60%", h: "h-7", delay: "0.22s", dur: "0.38s" },
  { left: "76%", h: "h-3", delay: "0.11s", dur: "0.30s" },
  { left: "90%", h: "h-5", delay: "0.27s", dur: "0.33s" },
];

export function BackToTop() {
  const [showTop, setShowTop] = useState(false);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 300);
      if (window.scrollY <= 10) setLaunching(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    setLaunching(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setLaunching(false), 1000);
  };

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
        showTop || launching ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <button
        type="button"
        aria-label="Back to top"
        onClick={scrollToTop}
        className={`flex size-11 cursor-pointer items-center justify-center rounded-full border-2 bg-paper text-lg font-bold shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-flame hover:text-flame hover:shadow-[0_0_14px_rgba(56,189,248,0.5)] ${
          launching
            ? "-translate-y-3 scale-110 border-flame text-flame shadow-[0_0_20px_rgba(56,189,248,0.85)]"
            : "border-ink"
        }`}
      >
        ↑
      </button>
      {launching && (
        <div className="pointer-events-none absolute top-full left-1/2 -mt-3 h-9 w-8 -translate-x-1/2" aria-hidden="true">
          {STREAKS.map((s, idx) => (
            <span
              key={idx}
              style={{ left: s.left, animationDelay: s.delay, animationDuration: s.dur }}
              className={`air-streak absolute top-0 w-0.5 rounded-full bg-gradient-to-b from-sky-300 via-flame to-transparent ${s.h}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
