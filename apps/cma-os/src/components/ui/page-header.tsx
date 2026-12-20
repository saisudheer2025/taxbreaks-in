import Link from "next/link";
import * as React from "react";
import { cn } from "./button";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  href?: string;
  className?: string;
}

export function PageHeader({
  title,
  description,
  action,
  href,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("flex items-center justify-between space-y-4 md:space-y-0 md:flex-row", className)}>
      <div>
        <h1 className="text-2xl font-bold text-cma-ink">{title}</h1>
        {description && (
          <p className="text-cma-muted text-sm mt-1">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-3">
        {href && action ? (
          <Link href={href} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-cma-primary text-cma-surface text-xs font-medium hover:bg-cma-primary-hover shadow-sm">
            {action}
          </Link>
        ) : (
          action
        )}
      </div>
    </div>
  );
}

export interface PageShellProps {
  children: React.ReactNode;
  className?: string;
}

export function PageShell({ children, className }: PageShellProps) {
  return (
    <div className={cn("max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8", className)}>
      {children}
    </div>
  );
}
