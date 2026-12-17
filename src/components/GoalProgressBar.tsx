import { formatInr } from "@/lib/format";

const TONE_CLASSES = {
  emerald: "bg-emerald-500",
  vermilion: "bg-rose-500",
  ink: "bg-slate-900",
} as const;

export function GoalProgressBar({
  label,
  currentInr,
  capInr,
  tone = "emerald",
}: {
  label: string;
  currentInr: number;
  capInr: number;
  tone?: keyof typeof TONE_CLASSES;
}) {
  const safeCap = Math.max(1, capInr);
  const clamped = Math.min(safeCap, Math.max(0, currentInr));
  const pct = Math.min(100, Math.round((clamped / safeCap) * 100));
  const remaining = Math.max(0, safeCap - currentInr);
  const overCap = currentInr > safeCap;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
        <span className="font-medium text-slate-600">{label}</span>
        <span
          className={
            overCap
              ? "font-semibold text-amber-700"
              : pct >= 100
                ? "font-semibold text-emerald-700"
                : "text-slate-500"
          }
        >
          {overCap
            ? `Capped at ${formatInr(safeCap)}`
            : remaining === 0
              ? `Full ${formatInr(safeCap)} used`
              : `${formatInr(remaining)} left`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${TONE_CLASSES[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
