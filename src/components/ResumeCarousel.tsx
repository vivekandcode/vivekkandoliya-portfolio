import { useRef, useState, type TouchEvent } from "react";
import type { ResumeItem } from "../types";
import { ResumeCard } from "./ResumeCard";

interface ResumeCarouselProps {
  items: ResumeItem[];
}

/** Stacked card deck for multiple resumes: active card in front, adjacent cards peeking behind. */
export function ResumeCarousel({ items }: ResumeCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (items.length === 1) {
    return <ResumeCard item={items[0]} />;
  }

  const goTo = (index: number) => {
    setActiveIndex(Math.max(0, Math.min(items.length - 1, index)));
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
  };

  return (
    <div className="grid gap-4">
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative overflow-x-clip py-2"
      >
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous resume"
          className="absolute left-0 top-1/2 z-30 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-ink/50 bg-paper/95 text-ink shadow-md backdrop-blur-sm transition hover:border-flame hover:bg-sun hover:text-flame disabled:cursor-not-allowed disabled:opacity-25 sm:flex"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        <div className="mx-auto grid w-[90%] min-w-0 grid-cols-1 items-start sm:w-[86%]">
          {items.map((item, i) => {
            const offset = i - activeIndex;
            const isActive = offset === 0;
            const isNext = offset === 1;
            const isPrev = offset === -1;

            let stateClass = "pointer-events-none z-0 scale-90 opacity-0";
            if (isActive) {
              stateClass = "z-20 translate-x-0 scale-100 opacity-100 shadow-[0_14px_34px_rgba(0,0,0,0.45)]";
            } else if (isNext) {
              stateClass = "z-10 translate-x-[7%] scale-[0.94] cursor-pointer opacity-65 hover:opacity-85";
            } else if (isPrev) {
              stateClass = "z-10 -translate-x-[7%] scale-[0.94] cursor-pointer opacity-65 hover:opacity-85";
            }

            return (
              <div
                key={item._id ?? item.publicId}
                role={isActive ? undefined : "button"}
                tabIndex={isNext || isPrev ? 0 : -1}
                aria-hidden={!isActive && !isNext && !isPrev}
                aria-label={isActive ? undefined : `Show ${item.label}`}
                onClick={() => { if (!isActive) goTo(i); }}
                onKeyDown={(e) => {
                  if (!isActive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    goTo(i);
                  }
                }}
                className={`col-start-1 row-start-1 w-full min-w-0 rounded-2xl transition-all duration-200 ease-out ${stateClass}`}
              >
                <div className={`w-full min-w-0 ${isActive ? "" : "pointer-events-none"}`}>
                  <ResumeCard item={item} />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === items.length - 1}
          aria-label="Next resume"
          className="absolute right-0 top-1/2 z-30 hidden size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-ink/50 bg-paper/95 text-ink shadow-md backdrop-blur-sm transition hover:border-flame hover:bg-sun hover:text-flame disabled:cursor-not-allowed disabled:opacity-25 sm:flex"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous resume"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-ink/50 bg-paper text-ink transition hover:border-flame hover:bg-sun hover:text-flame disabled:cursor-not-allowed disabled:opacity-25 sm:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Resume slides">
          {items.map((item, i) => (
            <button
              key={item._id ?? item.publicId}
              type="button"
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`Show ${item.label}`}
              onClick={() => goTo(i)}
              className={`h-2.5 rounded-full border border-ink/50 transition-all duration-200 ${
                i === activeIndex ? "w-7 border-flame bg-flame" : "w-2.5 bg-paper hover:bg-sun"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === items.length - 1}
          aria-label="Next resume"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-ink/50 bg-paper text-ink transition hover:border-flame hover:bg-sun hover:text-flame disabled:cursor-not-allowed disabled:opacity-25 sm:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="size-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
