import { useId } from "react";
import { Button } from "./Button";

const PRESET_SWATCHES = [
  "#38bdf8",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#f43f5e",
  "#f59e0b",
  "#facc15",
  "#34d399",
  "#10b981",
];

interface SingleColorPickerProps {
  mode: "single";
  label: string;
  value: string;
  onChange: (color: string) => void;
}

interface GroupColorPickerProps {
  mode: "group";
  label: string;
  value: string[];
  onChange: (colors: string[]) => void;
  minColors?: number;
}

export type ColorPickerProps = SingleColorPickerProps | GroupColorPickerProps;

export function ColorPicker(props: ColorPickerProps) {
  const id = useId();

  if (props.mode === "single") {
    const { label, value, onChange } = props;
    return (
      <div className="grid gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={id}
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-9 w-12 cursor-pointer rounded-lg border border-ink/50 bg-paper p-0.5"
          />
          <input
            type="text"
            aria-label={`${label} hex value`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-28 rounded-lg border border-ink/50 bg-paper px-2.5 py-1 font-mono text-sm"
          />
          <div className="flex flex-wrap gap-1.5">
            {PRESET_SWATCHES.map((swatch) => (
              <Button
                key={swatch}
                type="button"
                aria-label={`Select ${swatch}`}
                onClick={() => onChange(swatch)}
                style={{ backgroundColor: swatch }}
                className={`size-6 rounded-full p-0 ${value.toLowerCase() === swatch ? "ring-2 ring-ink ring-offset-2 ring-offset-paper" : ""}`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const { label, value, onChange, minColors = 2 } = props;
  const updateColor = (index: number, nextColor: string) =>
    onChange(value.map((c, i) => (i === index ? nextColor : c)));
  const removeColor = (index: number) => {
    if (value.length <= minColors) return;
    onChange(value.filter((_, i) => i !== index));
  };
  const addColor = () => {
    const next = PRESET_SWATCHES[value.length % PRESET_SWATCHES.length];
    onChange([...value, next]);
  };

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <Button type="button" onClick={addColor} className="text-xs">
          + Add Color
        </Button>
      </div>

      <div
        aria-label={`${label} gradient preview`}
        className="h-3 w-full rounded-full border border-ink/50"
        style={{ background: `linear-gradient(90deg, ${value.join(", ")})` }}
      />

      <div className="flex flex-wrap gap-2">
        {value.map((color, idx) => (
          <div key={idx} className="flex items-center gap-1.5 rounded-lg border border-ink/50 bg-lilac/40 px-2 py-1">
            <input
              type="color"
              aria-label={`${label} color ${idx + 1}`}
              value={color}
              onChange={(e) => updateColor(idx, e.target.value)}
              className="h-7 w-9 cursor-pointer rounded border border-ink/50 bg-transparent p-0"
            />
            <span className="font-mono text-xs">{color}</span>
            {value.length > minColors && (
              <Button
                type="button"
                aria-label={`Remove color ${idx + 1}`}
                onClick={() => removeColor(idx)}
                className="border-0 px-1 py-0 text-xs hover:bg-transparent hover:text-flame"
              >
                ×
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
