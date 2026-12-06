const HOLLOW_SIZES = ["110px", "260px", "160px", "420px", "200px", "340px", "130px", "480px"];
const HOLLOW_STROKES = [
  "rgba(56, 189, 248, 0.45)",
  "rgba(192, 132, 252, 0.45)",
  "rgba(244, 114, 182, 0.45)",
  "rgba(52, 211, 153, 0.45)",
];

export function SkillsBackdrop({ names }: { names: string[] }) {
  if (!names.length) return null;
  const track = [...names, ...names];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none opacity-30 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="marquee-rtl flex h-full w-max flex-col flex-wrap content-center items-center justify-center gap-x-10 gap-y-2 pt-8">
        {track.map((name, idx) => (
          <span
            key={idx}
            style={{
              fontSize: HOLLOW_SIZES[(idx * 3) % HOLLOW_SIZES.length],
              WebkitTextStroke: `1.5px ${HOLLOW_STROKES[idx % HOLLOW_STROKES.length]}`,
              color: "transparent",
              lineHeight: 0.85,
            }}
            className="font-display font-extrabold uppercase whitespace-nowrap"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
