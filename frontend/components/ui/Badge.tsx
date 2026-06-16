import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "live" | "verified" | "category" | "status" | "aiScore";
  color?: "blue" | "green" | "amber" | "red" | "slate";
  score?: number; // Used for aiScore
}

export default function Badge({ children, className, variant = "default", color = "slate", score }: BadgeProps) {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
    green: "bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
    amber: "bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
    red: "bg-red-50 text-red-600 border border-red-100 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
    slate: "bg-slate-50 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
  };

  if (variant === "aiScore" && score !== undefined) {
    let scoreColor: keyof typeof colorStyles = "red";
    if (score >= 80) scoreColor = "green";
    else if (score >= 50) scoreColor = "amber";
    
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
        colorStyles[scoreColor],
        className
      )}>
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
        {children} {score}%
      </span>
    );
  }

  if (variant === "live") {
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
        colorStyles.red, // Usually red for live
        className
      )}>
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-live" />
        {children}
      </span>
    );
  }

  if (variant === "verified") {
    return (
      <span className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
        colorStyles.green,
        className
      )}>
        <svg className="w-3 h-3 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
        {children}
      </span>
    );
  }

  return (
    <span className={cn(
      "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest",
      colorStyles[color],
      className
    )}>
      {children}
    </span>
  );
}
