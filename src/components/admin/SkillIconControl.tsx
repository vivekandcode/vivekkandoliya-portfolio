import { useRef, useState } from "react";
import { api } from "../../lib/api";
import { resizeIconFile } from "../../lib/imageResize";
import { Button } from "../Button";

interface SkillIconControlProps {
  iconUrl?: string;
  disabled?: boolean;
  onUploaded: (result: { iconUrl: string; iconPublicId: string }) => Promise<void>;
  onRemove: () => Promise<void>;
}

/** Reusable admin control for uploading (with browser downsizing), replacing, or removing a skill icon. */
export function SkillIconControl({ iconUrl, disabled = false, onUploaded, onRemove }: SkillIconControlProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const small = await resizeIconFile(file, 96);
      const { publicId, url } = await api.uploadFile(small);
      await onUploaded({ iconUrl: url, iconPublicId: publicId });
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    try {
      await onRemove();
    } finally {
      setBusy(false);
    }
  };

  const isDisabled = disabled || busy;

  return (
    <div className="flex items-center gap-2">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink/30 bg-paper">
        {iconUrl ? (
          <img src={iconUrl} alt="" className="size-6 object-contain" />
        ) : (
          <span className="text-[10px] font-semibold opacity-40">No icon</span>
        )}
      </span>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={isDisabled}
        className="sr-only"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <Button
        type="button"
        isLoading={busy}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="text-xs"
      >
        {iconUrl ? "Replace" : "Icon"}
      </Button>

      {iconUrl && (
        <Button
          type="button"
          disabled={isDisabled}
          onClick={handleRemove}
          className="text-xs"
        >
          Remove
        </Button>
      )}
    </div>
  );
}

