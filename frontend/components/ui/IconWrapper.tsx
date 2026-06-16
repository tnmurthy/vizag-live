import { cn } from "@/lib/utils";
import * as LucideIcons from "lucide-react";

export type IconName = keyof typeof LucideIcons;

interface IconWrapperProps {
  name: string;
  className?: string;
  size?: number | string;
  color?: string;
  strokeWidth?: number;
}

// Fallback icon if name doesn't exist
const FallbackIcon = LucideIcons.HelpCircle;

export default function IconWrapper({ name, className, size = 20, color, strokeWidth = 2 }: IconWrapperProps) {
  // Try to find the icon from lucide-react
  // e.g., if passed "Bot", it looks for LucideIcons["Bot"]
  const IconComponent = (LucideIcons as any)[name] || FallbackIcon;
  
  return (
    <IconComponent 
      className={cn("lucide-icon", className)} 
      size={size} 
      color={color} 
      strokeWidth={strokeWidth} 
    />
  );
}
