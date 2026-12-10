import { useRef, useState, type DragEvent } from "react";

interface FileDropUploadProps {
  accept?: string;
  multiple?: boolean;
  busy?: boolean;
  label?: string;
  hint?: string;
  onFiles: (files: FileList) => void | Promise<void>;
}

/** Reusable multi-file picker with drag-and-drop support. */
export function FileDropUpload({
  accept,
  multiple = true,
  busy = false,
  label = "Upload files",
  hint = "Click to choose files or drag and drop",
  onFiles,
}: FileDropUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length || busy) return;
    onFiles(files);
    if (inputRef.current) inputRef.current.value = "";
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      role="button"
      tabIndex={busy ? -1 : 0}
      aria-disabled={busy}
      onClick={() => !busy && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (!busy && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`grid cursor-pointer place-items-center gap-1.5 rounded-xl border-2 border-dashed p-6 text-center transition ${
        busy
          ? "cursor-not-allowed border-ink/25 bg-lilac/20 opacity-60"
          : dragging
            ? "border-flame bg-sun/80 shadow-[0_0_16px_rgba(56,189,248,0.25)]"
            : "border-ink/40 bg-lilac/30 hover:border-flame hover:bg-sun/50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={busy}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <span className="font-display text-base font-bold">
        {busy ? "Uploading..." : label}
      </span>
      <span className="text-xs opacity-70">{hint}</span>
    </div>
  );
}
