import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "accent" | "outline" | "warning" | "danger";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-surface text-foreground border border-border",
  accent: "bg-accent-soft text-accent border border-accent/25",
  outline: "bg-transparent text-muted border border-border",
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25",
  danger: "bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/25",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-mono font-medium",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    />
  );
}

