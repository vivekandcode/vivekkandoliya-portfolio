import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { applyGlobalBackground, DEFAULT_COLORS, resolveColors } from "../lib/colors";
import type { ColorConfig } from "../types";
import { Button } from "./Button";
import { ColorPicker } from "./ColorPicker";
import { Loader } from "./Loader";

export function ColorSettings() {
  const [colors, setColors] = useState<ColorConfig>(DEFAULT_COLORS);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.content()
      .then((c) => {
        const resolved = resolveColors(c.settings.colors);
        setColors(resolved);
        applyGlobalBackground(resolved.globalBackground);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading colors..." />;

  const updateField = <K extends keyof ColorConfig>(key: K, value: ColorConfig[K]) => {
    setSaved(false);
    setColors((prev) => ({ ...prev, [key]: value }));
  };

  const save = async (next: ColorConfig) => {
    setBusy(true);
    setSaved(false);
    try {
      await api.saveSettings({ colors: next });
      applyGlobalBackground(next.globalBackground);
      setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setColors(DEFAULT_COLORS);
    return save(DEFAULT_COLORS);
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {saved && <span className="text-sm font-semibold text-emerald-400">Saved</span>}
        <Button type="button" disabled={busy} onClick={reset}>Reset Defaults</Button>
        <Button type="button" isLoading={busy} onClick={() => save(colors)}>Save Colors</Button>
      </div>

      <div className="grid gap-5">
        <ColorPicker
          mode="group"
          label="Logo Badge"
          value={colors.logo}
          onChange={(v) => updateField("logo", v)}
        />
        <ColorPicker
          mode="group"
          label="Name Title"
          value={colors.nameTitle}
          onChange={(v) => updateField("nameTitle", v)}
        />
        <ColorPicker
          mode="group"
          label="Project Title Hover"
          value={colors.projectHover}
          onChange={(v) => updateField("projectHover", v)}
        />
        <ColorPicker
          mode="group"
          label="Email Hover"
          value={colors.emailHover}
          onChange={(v) => updateField("emailHover", v)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <ColorPicker
            mode="single"
            label="Global Background Color"
            value={colors.globalBackground}
            onChange={(v) => updateField("globalBackground", v)}
          />
          <ColorPicker
            mode="single"
            label="Navbar Hover"
            value={colors.navHover}
            onChange={(v) => updateField("navHover", v)}
          />
          <ColorPicker
            mode="single"
            label="Skill Tag Hover"
            value={colors.skillHover}
            onChange={(v) => updateField("skillHover", v)}
          />
        </div>
      </div>
    </div>
  );
}
