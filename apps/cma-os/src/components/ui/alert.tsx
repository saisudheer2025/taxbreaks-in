import * as React from "react";
import { cn } from "@/components/ui/button";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warn" | "danger";
  title?: string;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", title, ...props }, ref) => {
    const variants: Record<string, string> = {
      default:
        "border-cma-border bg-cma-surface text-cma-ink shadow-sm",
      success:
        "border-cma-success/20 bg-cma-success-light text-cma-success",
      warn: "border-cma-warn/20 bg-cma-warn-light text-cma-warn",
      danger: "border-cma-danger/20 bg-cma-danger-light text-cma-danger",
    };
    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "rounded-lg border p-4 text-sm",
          variants[variant],
          className,
        )}
        {...props}
      >
        {title && (
          <h3 className="font-semibold mb-1">{title}</h3>
        )}
        {props.children}
      </div>
    );
  },
);
Alert.displayName = "Alert";
