import { useEffect, useRef, useState } from "react";

export function useTypewriter(target: string, backspaceMs = 28, typeMs = 38): string {
  const [displayed, setDisplayed] = useState(target);
  const currentRef = useRef(target);
  currentRef.current = displayed;

  useEffect(() => {
    if (target === currentRef.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayed(target);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    let text = currentRef.current;
    let deleting = text.length > 0;

    const step = () => {
      if (deleting) {
        text = text.slice(0, -1);
        setDisplayed(text);
        if (text.length === 0) {
          deleting = false;
          timer = setTimeout(step, typeMs);
        } else {
          timer = setTimeout(step, backspaceMs);
        }
      } else if (text.length < target.length) {
        text = target.slice(0, text.length + 1);
        setDisplayed(text);
        if (text.length < target.length) {
          timer = setTimeout(step, typeMs);
        }
      }
    };

    timer = setTimeout(step, deleting ? backspaceMs : typeMs);
    return () => clearTimeout(timer);
  }, [target, backspaceMs, typeMs]);

  return displayed;
}
