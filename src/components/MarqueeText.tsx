import { useEffect, useRef, useState } from "react";

interface MarqueeTextProps {
  text: string;
  delayMs?: number;
  className?: string;
}

/** Smoothly scrolls overflowing text to the left after `delayMs` (default 5s), then resets. */
export function MarqueeText({ text, delayMs = 5000, className = "" }: MarqueeTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(0);
  const [shift, setShift] = useState(0);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const span = textRef.current;
    if (!container || !span) return;

    const measure = () => {
      const diff = Math.max(0, span.scrollWidth - container.clientWidth);
      setOverflow(diff);
      if (diff === 0) {
        setAnimate(false);
        setShift(0);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    ro.observe(span);
    return () => ro.disconnect();
  }, [text]);

  useEffect(() => {
    if (overflow <= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAnimate(false);
      setShift(0);
      return;
    }

    const slideMs = Math.max(2200, overflow * 28);
    const holdEndMs = 1500;
    let t1 = 0;
    let t2 = 0;
    let t3 = 0;

    const runCycle = () => {
      setAnimate(false);
      setShift(0);
      t1 = window.setTimeout(() => {
        setAnimate(true);
        setShift(-overflow);
        t2 = window.setTimeout(() => {
          t3 = window.setTimeout(runCycle, holdEndMs);
        }, slideMs);
      }, delayMs);
    };

    runCycle();
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [overflow, delayMs]);

  const durationMs = Math.max(2200, overflow * 28);

  return (
    <div ref={containerRef} className={`w-full overflow-hidden whitespace-nowrap ${className}`}>
      <span
        ref={textRef}
        style={{
          transform: `translateX(${shift}px)`,
          transition: animate ? `transform ${durationMs}ms linear` : "none",
        }}
        className="inline-block will-change-transform"
      >
        {text}
      </span>
    </div>
  );
}

