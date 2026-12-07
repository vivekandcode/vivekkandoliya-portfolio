interface LoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export function Loader({ label = "Loading...", fullScreen = false }: LoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 ${fullScreen ? "min-h-screen" : "py-12"}`}
    >
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-3 border-flame border-t-transparent"
      />
      <span className="text-sm font-medium opacity-75">{label}</span>
    </div>
  );
}
