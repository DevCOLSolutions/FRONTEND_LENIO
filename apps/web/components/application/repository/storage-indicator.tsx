"use client"

import React from "react"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"
import { HardDrive, AlertTriangle } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface StorageIndicatorProps {
  compact?: boolean
  className?: string
}

export const StorageIndicator: React.FC<StorageIndicatorProps> = ({
  compact = false,
  className,
}) => {
  const { data: storage, isLoading } = useRepositoryStorage()

  if (isLoading || !storage) {
    return (
      <div className={cn("animate-pulse p-3 rounded-xl bg-muted/40", className)}>
        <div className="h-2 bg-muted rounded w-full mb-2" />
        <div className="h-2.5 bg-muted rounded w-2/3" />
      </div>
    )
  }

  const { usedBytes, maxBytes, usedPercentage, planTier } = storage
  const isWarning = usedPercentage >= 80 && usedPercentage < 95
  const isCritical = usedPercentage >= 95

  const barColor = isCritical
    ? "bg-red-500"
    : isWarning
    ? "bg-amber-500"
    : "bg-[#19303E] dark:bg-primary"

  if (compact) {
    return (
      <div className={cn("p-3 rounded-xl border border-border bg-card/60 space-y-2", className)}>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            {isCritical ? (
              <AlertTriangle className="size-3.5 text-red-500" />
            ) : (
              <HardDrive className="size-3.5 text-muted-foreground" />
            )}
            <span>Almacenamiento</span>
          </div>
          <span
            className={cn(
              "text-[11px] font-bold",
              isCritical
                ? "text-red-600 dark:text-red-400"
                : isWarning
                ? "text-amber-600 dark:text-amber-400"
                : "text-muted-foreground"
            )}
          >
            {Math.round(usedPercentage)}%
          </span>
        </div>

        {/* Barra de Progreso */}
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div
            className={cn("h-full transition-all duration-500 rounded-full", barColor)}
            style={{ width: `${Math.min(100, Math.max(2, usedPercentage))}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{formatBytes(usedBytes)} de {formatBytes(maxBytes)}</span>
          {planTier && <span className="font-semibold uppercase text-primary/80">{planTier}</span>}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="w-32 sm:w-44 space-y-1">
        <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
          <span>{formatBytes(usedBytes)} de {formatBytes(maxBytes)}</span>
          <span
            className={cn(
              "font-bold",
              isCritical
                ? "text-red-500"
                : isWarning
                ? "text-amber-500"
                : "text-foreground"
            )}
          >
            {Math.round(usedPercentage)}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div
            className={cn("h-full transition-all duration-500 rounded-full", barColor)}
            style={{ width: `${Math.min(100, Math.max(2, usedPercentage))}%` }}
          />
        </div>
      </div>
    </div>
  )
}
