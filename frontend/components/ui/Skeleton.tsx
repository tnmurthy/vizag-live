import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "text" | "card" | "avatar" | "image" | "stat";
}

export default function Skeleton({ className, variant = "text" }: SkeletonProps) {
  const variants = {
    text: "h-4 w-full rounded",
    card: "h-32 w-full rounded-xl",
    avatar: "h-10 w-10 rounded-full",
    image: "h-48 w-full rounded-xl",
    stat: "h-8 w-24 rounded"
  };

  return (
    <div 
      className={cn(
        "animate-shimmer bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 dark:from-white/5 dark:via-white/10 dark:to-white/5 bg-[length:400px_100%]",
        variants[variant],
        className
      )} 
    />
  );
}
