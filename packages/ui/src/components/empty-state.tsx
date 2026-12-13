import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  compact?: boolean
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "rounded-lg border border-dashed border-border bg-card flex flex-col items-center justify-center text-center",
        compact ? "p-6 space-y-2.5" : "p-10 space-y-3 min-h-[260px]",
        className
      )}
    >
      {icon && (
        <div className="size-10 rounded-lg border border-border bg-muted/40 text-muted-foreground flex items-center justify-center [&>svg]:size-5">
          {icon}
        </div>
      )}

      <div className="space-y-1 max-w-md">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {action}
        </div>
      )}
    </div>
  )
}

