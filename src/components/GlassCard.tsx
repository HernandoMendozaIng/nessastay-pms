import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className = "", hover = false }: GlassCardProps) {
  return (
    <div
      className={`liquid-glass ios-rounded p-5 transition-all duration-300 ${
        hover ? "hover:shadow-lg hover:scale-[1.01]" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface GlassBadgeProps {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "destructive" | "info";
  className?: string;
}

export function GlassBadge({ children, variant = "default", className = "" }: GlassBadgeProps) {
  const variantStyles = {
    default: "bg-secondary text-secondary-foreground",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    destructive: "bg-destructive/15 text-destructive",
    info: "bg-info/15 text-info",
  };

  return (
    <span
      className={`inline-flex items-center ios-pill px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
