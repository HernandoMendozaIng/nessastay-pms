// ============================================================
// NessaStay PMS — Enhanced Empty State Component
// FASE 2: ITEM-1 — UX para listas vacías en todos los módulos
// Variantes: default | sm | lg | Colores: primary | muted | warning | destructive
// ============================================================
import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateVariant = "default" | "sm" | "lg";
type EmptyStateColor = "primary" | "muted" | "warning" | "success";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  variant?: EmptyStateVariant;
  color?: EmptyStateColor;
  className?: string;
}

const variantStyles: Record<EmptyStateVariant, {
  wrapper: string;
  iconBox: string;
  icon: string;
  title: string;
  description: string;
}> = {
  sm: {
    wrapper: "py-8 px-3",
    iconBox: "h-10 w-10 rounded-xl mb-3",
    icon: "h-5 w-5",
    title: "text-[13px] font-semibold",
    description: "text-[12px] max-w-xs",
  },
  default: {
    wrapper: "py-12 px-4",
    iconBox: "h-16 w-16 rounded-2xl mb-5",
    icon: "h-7 w-7",
    title: "text-[15px] font-semibold",
    description: "text-[13px] max-w-sm",
  },
  lg: {
    wrapper: "py-20 px-6",
    iconBox: "h-20 w-20 rounded-3xl mb-6",
    icon: "h-10 w-10",
    title: "text-lg font-semibold",
    description: "text-[14px] max-w-md",
  },
};

const colorStyles: Record<EmptyStateColor, { iconBox: string; icon: string }> = {
  primary: { iconBox: "bg-primary/10", icon: "text-primary" },
  muted:   { iconBox: "bg-muted/80",   icon: "text-muted-foreground" },
  warning: { iconBox: "bg-amber-500/10", icon: "text-amber-500" },
  success: { iconBox: "bg-emerald-500/10", icon: "text-emerald-500" },
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  variant = "default",
  color = "primary",
  className,
}: EmptyStateProps) {
  const v = variantStyles[variant];
  const c = colorStyles[color];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center animate-fade-up",
        v.wrapper,
        className
      )}
    >
      {/* Icon Box */}
      <div
        className={cn(
          "flex items-center justify-center shrink-0 shadow-sm",
          v.iconBox,
          c.iconBox
        )}
      >
        <Icon className={cn(v.icon, c.icon)} />
      </div>

      {/* Text */}
      <h3 className={cn("tracking-tight text-foreground", v.title)}>
        {title}
      </h3>
      {description && (
        <p className={cn("text-muted-foreground mt-1.5 leading-relaxed", v.description)}>
          {description}
        </p>
      )}

      {/* Optional CTA */}
      {action && (
        <div className="mt-5">
          {action}
        </div>
      )}
    </div>
  );
}
