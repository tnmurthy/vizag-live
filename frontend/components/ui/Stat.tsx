import { cn } from "@/lib/utils";

interface StatProps {
  label: string;
  value: string | number;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  className?: string;
}

export default function Stat({ label, value, trend, trendValue, className }: StatProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p className="heading-section text-slate-500 dark:text-text-muted">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
        {trend && (
          <span className={cn(
            "text-xs font-bold flex items-center",
            trend === "up" ? "text-emerald-500 dark:text-emerald-400" : 
            trend === "down" ? "text-red-500 dark:text-red-400" : 
            "text-slate-500 dark:text-slate-400"
          )}>
            {trend === "up" && "↑"}
            {trend === "down" && "↓"}
            {trend === "neutral" && "•"}
            {trendValue && <span className="ml-0.5">{trendValue}</span>}
          </span>
        )}
      </div>
    </div>
  );
}
