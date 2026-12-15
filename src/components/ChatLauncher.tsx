import { useCallback, useEffect, useRef, useState } from "react";

interface EasyPeasyChatAPI {
  hidden?: boolean;
  open?: () => void;
  close?: () => void;
  toggle?: () => void;
  hide?: () => void;
  show?: () => void;
  isOpen?: () => boolean;
  isVisible?: () => boolean;
  addEventListener?: (type: string, fn: () => void) => void;
  removeEventListener?: (type: string, fn: () => void) => void;
}

declare global {
  interface Window {
    easyPeasyChat?: EasyPeasyChatAPI;
  }
}

/** Custom 48x48px floating launcher for the Easy-Peasy AI chat widget. */
export function ChatLauncher() {
  const [ready, setReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const pendingOpenRef = useRef(false);
  const listenersBoundRef = useRef(false);

  const openWidget = useCallback(() => {
    const api = window.easyPeasyChat;
    if (!api || typeof api.open !== "function") return false;
    api.show?.();
    api.open();
    return true;
  }, []);

  useEffect(() => {
    const onOpen = () => setChatOpen(true);
    const onClose = () => {
      setChatOpen(false);
      window.easyPeasyChat?.hide?.();
    };

    const attach = () => {
      const api = window.easyPeasyChat;
      if (!api || typeof api.open !== "function") return;
      setReady(true);

      if (!listenersBoundRef.current && typeof api.addEventListener === "function") {
        api.addEventListener("open", onOpen);
        api.addEventListener("close", onClose);
        listenersBoundRef.current = true;
      }

      if (typeof api.isOpen === "function" && api.isOpen()) {
        setChatOpen(true);
      }

      if (pendingOpenRef.current) {
        pendingOpenRef.current = false;
        openWidget();
      }
    };

    attach();
    window.addEventListener("easy-peasy-chat:ready", attach);
    return () => {
      window.removeEventListener("easy-peasy-chat:ready", attach);
      const api = window.easyPeasyChat;
      if (listenersBoundRef.current && typeof api?.removeEventListener === "function") {
        api.removeEventListener("open", onOpen);
        api.removeEventListener("close", onClose);
        listenersBoundRef.current = false;
      }
    };
  }, [openWidget]);

  const handleClick = () => {
    if (!ready || !openWidget()) {
      pendingOpenRef.current = true;
    }
  };

  if (chatOpen) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Open chat"
      className="fixed bottom-4 right-4 z-50 flex size-[48px] cursor-pointer items-center justify-center rounded-full bg-[#2D596C] text-white shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="40 20 310 250"
        className="size-[35px]"
        aria-hidden="true"
      >
        <style>{`
          .shape {
            fill: var(--icon-fill, none);
            stroke: var(--icon-stroke, currentColor);
            stroke-width: var(--icon-stroke-width, 14);
            stroke-linecap: round;
            stroke-linejoin: round;
          }
          .eye {
            fill: var(--icon-eye-fill, none);
            stroke: var(--icon-stroke, currentColor);
            stroke-width: var(--icon-stroke-width, 14);
            stroke-linecap: round;
          }
          .line {
            fill: none;
            stroke: var(--icon-stroke, currentColor);
            stroke-width: var(--icon-stroke-width, 14);
            stroke-linecap: round;
            stroke-linejoin: round;
          }
        `}</style>

        <path className="line" d="M195 57 V100" />
        <circle className="shape" cx="195" cy="42" r="15" />

        <rect className="shape" x="58" y="142" width="30" height="72" rx="10" />
        <rect className="shape" x="307" y="142" width="30" height="72" rx="10" />

        <rect className="shape" x="87" y="103" width="220" height="148" rx="30" />

        <circle className="eye" cx="152" cy="160" r="13" />
        <circle className="eye" cx="240" cy="160" r="13" />

        <path className="line" d="M167 214 Q196 228 226 214" />
      </svg>
    </button>
  );
}

