import { cn } from "@/lib/utils";

interface DataUnavailableProps {
  /** What isn't available, e.g. "Beach safety conditions". */
  what: string;
  /** Optional safer place to look meanwhile, e.g. "Check with lifeguards on site." */
  hint?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Shown where live data is not connected yet. Replaces hard-coded or
 * hash-generated placeholder values: an honest "not available" is safer than
 * a plausible number (docs/DATA_STANDARDS.md, rules 1 and 4).
 */
export default function DataUnavailable({ what, hint, compact = false, className }: DataUnavailableProps) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-center",
        compact ? "p-3" : "p-6",
        className
      )}
    >
      <p className={cn("font-bold text-slate-700 dark:text-slate-200", compact ? "text-xs" : "text-sm")}>
        {what} — live data not available yet
      </p>
      {hint && (
        <p className={cn("text-slate-500 dark:text-slate-400 mt-1", compact ? "text-[10px]" : "text-xs")}>{hint}</p>
      )}
    </div>
  );
}
