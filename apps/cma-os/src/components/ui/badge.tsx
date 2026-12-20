import * as React from "react";
import { cn } from "@/components/ui/button";

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "success" | "warn" | "danger";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants: Record<string, string> = {
      default: "border-cma-border bg-cma-surface-soft text-cma-ink",
      secondary:
        "border-cma-border bg-cma-surface text-cma-ink-soft hover:bg-cma-surface-soft",
      success:
        "border-cma-success/20 bg-cma-success-light text-cma-success",
      warn: "border-cma-warn/20 bg-cma-warn-light text-cma-warn",
      danger: "border-cma-danger/20 bg-cma-danger-light text-cma-danger",
    };
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
          variants[variant],
          className,
        )}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";
