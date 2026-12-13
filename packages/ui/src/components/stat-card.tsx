import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"

export type StatCardTone = "default" | "info" | "success" | "warning" | "destructive"

const toneClasses: Record<StatCardTone, string> = {
  default: "bg-muted text-muted-foreground",
  info: "bg-info-subtle text-info",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  destructive: "bg-destructive-subtle text-destructive",
}

export interface StatCardProps {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  icon?: React.ReactNode
  tone?: StatCardTone
  isLoading?: boolean
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  isLoading = false,
  className,
}: StatCardProps) {
  return (
    <div
      data-slot="stat-card"
      className={cn(
        "rounded-lg border border-border bg-card p-4 shadow-xs flex items-start justify-between gap-3",
        className
      )}
    >
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-medium text-muted-foreground truncate">
          {label}
        </p>
        {isLoading ? (
          <Skeleton className="h-7 w-14 rounded-md" />
        ) : (
          <p className="text-2xl font-semibold tracking-tight text-foreground leading-tight">
            {value}
          </p>
        )}
        {hint && (
          <p className="text-xs text-muted-foreground truncate">{hint}</p>
        )}
      </div>

      {icon && (
        <div
          className={cn(
            "size-9 rounded-lg flex items-center justify-center shrink-0 [&>svg]:size-4",
            toneClasses[tone]
          )}
        >
          {icon}
        </div>
      )}
    </div>
  )
}

export interface StatGridProps {
  children: React.ReactNode
  columns?: 2 | 3 | 4
  className?: string
}

const gridCols: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
}

export function StatGrid({ children, columns = 4, className }: StatGridProps) {
  return (
    <div
      data-slot="stat-grid"
      className={cn("grid gap-3", gridCols[columns], className)}
    >
      {children}
    </div>
  )
}

