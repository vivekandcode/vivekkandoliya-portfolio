import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Checkbox } from "../../components/Checkbox";
import { Loader } from "../../components/Loader";
import type { Settings } from "../../types";

export function AnimationsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    api.content().then((c) => setSettings(c.settings));
  }, []);

  if (!settings) return <Loader label="Loading animation settings..." />;

  const keyboardTyping = settings.keyboardTyping === true;
  const highlightTitleOnType = settings.highlightTitleOnType === true;

  const update = async (patch: Partial<Settings>) => {
    setSettings({ ...settings, ...patch });
    await api.saveSettings(patch);
  };

  return (
    <div className="grid gap-4">
      <h2 className="font-display text-2xl font-extrabold">Animations</h2>
      <Checkbox
        label="Keyboard type animation"
        checked={keyboardTyping}
        onChange={(e) => update({ keyboardTyping: e.target.checked })}
      />
      <Checkbox
        label="Highlight title text on type animation"
        checked={highlightTitleOnType}
        disabled={!keyboardTyping}
        onChange={(e) => update({ highlightTitleOnType: e.target.checked })}
      />
    </div>
  );
}
