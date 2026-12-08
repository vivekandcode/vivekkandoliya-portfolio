import { useTypewriter } from "../lib/useTypewriter";

export function TypewriterText({ text }: { text: string }) {
  const displayed = useTypewriter(text);
  return <>{displayed || "\u00A0"}</>;
}
