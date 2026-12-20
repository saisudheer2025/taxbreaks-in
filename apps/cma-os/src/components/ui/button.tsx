import * as React from "react";

export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(" ");
}

const buttonVariants = (props: {
  variant?: "default" | "primary" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) => {
  const { variant = "default", size = "default", className } = props;
  const base =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cma-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  const variants: Record<string, string> = {
    default: "bg-cma-ink text-cma-surface hover:bg-cma-ink-soft shadow-sm",
    primary: "bg-cma-primary text-cma-surface hover:bg-cma-primary-hover shadow-sm",
    destructive: "bg-cma-danger text-cma-surface hover:bg-cma-danger/90 shadow-sm",
    outline: "border border-cma-border bg-cma-surface hover:bg-cma-surface-soft hover:border-cma-muted",
    secondary: "bg-cma-surface-soft text-cma-ink hover:bg-cma-border shadow-sm",
    ghost: "hover:bg-cma-surface-soft hover:text-cma-ink",
    link: "text-cma-primary underline-offset-4 hover:underline",
  };
  const sizes: Record<string, string> = {
    default: "h-10 px-4 py-2",
    sm: "h-9 rounded-md px-3",
    lg: "h-11 rounded-lg px-8",
    icon: "h-10 w-10",
  };
  return cn(base, variants[variant], sizes[size], className);
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Parameters<typeof buttonVariants>[0]["variant"];
  size?: Parameters<typeof buttonVariants>[0]["size"];
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      className={buttonVariants({ variant, size, className })}
      ref={ref}
      {...props}
    />
  ),
);
Button.displayName = "Button";
