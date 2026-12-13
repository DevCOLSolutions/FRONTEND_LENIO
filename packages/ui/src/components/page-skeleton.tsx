import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"

export type PageSkeletonVariant = "list" | "grid" | "detail" | "settings" | "table"

export interface PageSkeletonProps {
  variant?: PageSkeletonVariant
  statsCount?: number
  rowsCount?: number
  className?: string
}

export function PageSkeleton({
  variant = "list",
  statsCount = 3,
  rowsCount = 5,
  className,
}: PageSkeletonProps) {
  return (
    <div
      data-slot="page-skeleton"
      className={cn("space-y-6 p-6", className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52 rounded-md" />
          <Skeleton className="h-4 w-80 max-w-full rounded-md" />
        </div>
        <Skeleton className="h-8 w-32 rounded-md shrink-0" />
      </div>

      {/* Optional KPI cards */}
      {(variant === "grid" || variant === "list" || variant === "table") && statsCount > 0 && (
        <div
          className={cn(
            "grid gap-3",
            statsCount === 4
              ? "grid-cols-2 sm:grid-cols-4"
              : statsCount === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-3"
          )}
        >
          {Array.from({ length: statsCount }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-card p-4 space-y-2 shadow-xs"
            >
              <Skeleton className="h-3.5 w-24 rounded" />
              <Skeleton className="h-6 w-14 rounded" />
              <Skeleton className="h-3 w-32 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Body by variant */}
      {variant === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-card p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-8 rounded-lg shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-36 rounded" />
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
              </div>
              <Skeleton className="h-3.5 w-full rounded" />
              <Skeleton className="h-3.5 w-4/5 rounded" />
            </div>
          ))}
        </div>
      )}

      {(variant === "list" || variant === "table") && (
        <div className="rounded-lg border border-border bg-card p-4 space-y-3 shadow-xs">
          {Array.from({ length: rowsCount }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full rounded-md" />
          ))}
        </div>
      )}

      {variant === "detail" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="col-span-12 md:col-span-7 rounded-lg border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>
          <div className="col-span-12 md:col-span-5 rounded-lg border border-border bg-card p-5 space-y-3">
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-8 w-20 rounded" />
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
          <div className="col-span-12 rounded-lg border border-border bg-card p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-10 w-full rounded-md" />
            ))}
          </div>
        </div>
      )}

      {variant === "settings" && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-border bg-card p-5 space-y-3 shadow-xs"
            >
              <Skeleton className="h-5 w-44 rounded" />
              <Skeleton className="h-3.5 w-72 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Skeleton className="h-9 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

