import { cn } from "@/lib/utils";

interface CivicCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  variant?: "default" | "glass" | "elevated" | "featured" | "alert";
  size?: "compact" | "default" | "expanded";
  accentColor?: "civic" | "success" | "danger" | "alert" | "heritage";
  animateIn?: boolean;
}

export default function CivicCard({ 
  children, 
  className, 
  title, 
  subtitle, 
  variant = "default",
  size = "default",
  accentColor,
  animateIn = true
}: CivicCardProps) {
  
  const variantClasses = {
    default: "bg-white dark:bg-dark-bg border border-slate-200 dark:border-white/10 shadow-sm",
    glass: "liquid-glass",
    elevated: "bg-white dark:bg-dark-bg-secondary border border-slate-200 dark:border-white/10 shadow-lg",
    featured: "bg-gradient-to-br from-white to-slate-50 dark:from-dark-bg dark:to-dark-bg-secondary border border-slate-200 dark:border-white/20 shadow-md",
    alert: "bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50"
  };

  const sizeClasses = {
    compact: "p-3",
    default: "p-5",
    expanded: "p-8"
  };

  const headerSizeClasses = {
    compact: "px-3 py-2",
    default: "px-5 py-4",
    expanded: "px-8 py-5"
  };

  const accentClasses = {
    civic: "border-t-vizag-green",
    success: "border-t-success",
    danger: "border-t-red-500",
    alert: "border-t-amber-500",
    heritage: "border-t-heritage-gold"
  };

  return (
    <div className={cn(
      "rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
      variantClasses[variant],
      accentColor && `border-t-4 ${accentClasses[accentColor]}`,
      animateIn && "animate-liquid-in",
      className
    )}>
      {(title || subtitle) && (
        <div className={cn(
          "border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5",
          headerSizeClasses[size]
        )}>
          {title && <h3 className="heading-primary text-sm text-slate-900 dark:text-white">{title}</h3>}
          {subtitle && <p className="text-xs font-medium text-slate-500 dark:text-text-muted mt-1 uppercase tracking-widest">{subtitle}</p>}
        </div>
      )}
      <div className={cn("flex-grow", sizeClasses[size])}>
        {children}
      </div>
    </div>
  );
}
