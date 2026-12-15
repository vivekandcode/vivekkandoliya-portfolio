import { useId, type InputHTMLAttributes } from "react";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export function Checkbox({ label, disabled, className = "", id: propId, ...props }: CheckboxProps) {
  const autoId = useId();
  const id = propId ?? autoId;

  return (
    <label
      htmlFor={id}
      className={`inline-flex select-none items-center gap-2.5 text-sm font-medium ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      } ${className}`}
    >
      <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
        <input
          {...props}
          id={id}
          type="checkbox"
          disabled={disabled}
          className="peer sr-only"
        />
        <span className="flex size-5 items-center justify-center rounded-md border border-ink/50 bg-paper text-transparent transition-all duration-150 peer-checked:border-flame peer-checked:bg-flame peer-checked:text-slate-950 peer-checked:shadow-[0_0_10px_rgba(56,189,248,0.45)] peer-focus-visible:ring-2 peer-focus-visible:ring-flame peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper">
          <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
            <path
              d="M3.5 8.5L6.5 11.5L12.5 4.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}
