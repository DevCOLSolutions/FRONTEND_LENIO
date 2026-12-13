import * as React from "react"
import { Search } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"

export interface DataTableShellProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  toolbarStart?: React.ReactNode
  toolbarEnd?: React.ReactNode
  isLoading?: boolean
  loadingRows?: number
  isEmpty?: boolean
  emptyState?: React.ReactNode
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function DataTableShell({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Buscar...",
  toolbarStart,
  toolbarEnd,
  isLoading = false,
  loadingRows = 5,
  isEmpty = false,
  emptyState,
  footer,
  children,
  className,
}: DataTableShellProps) {
  const showToolbar = Boolean(onSearchChange || toolbarStart || toolbarEnd)

  return (
    <div data-slot="data-table-shell" className={cn("space-y-4", className)}>
      {showToolbar && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
            {onSearchChange && (
              <div className="relative w-full sm:w-64">
                <Search className="size-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="pl-8 bg-background"
                />
              </div>
            )}
            {toolbarStart}
          </div>

          {toolbarEnd && (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {toolbarEnd}
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-lg border border-border bg-card p-4 space-y-2.5 shadow-xs">
          {Array.from({ length: loadingRows }).map((_, idx) => (
            <Skeleton key={idx} className="h-9 w-full rounded-md" />
          ))}
        </div>
      ) : isEmpty && emptyState ? (
        emptyState
      ) : (
        <div className="rounded-lg border border-border bg-card overflow-hidden shadow-xs">
          {children}
        </div>
      )}

      {footer && !isLoading && !isEmpty && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {footer}
        </div>
      )}
    </div>
  )
}

