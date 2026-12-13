import * as React from "react"
import { AlertCircle, RotateCcw } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"

export interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title = "No pudimos cargar esta información",
  description = "Tus datos están a salvo. Intenta nuevamente en unos segundos.",
  onRetry,
  retryLabel = "Reintentar",
  className,
}: ErrorStateProps) {
  return (
    <div
      data-slot="error-state"
      role="alert"
      className={cn(
        "rounded-lg border border-border bg-card p-8 flex flex-col items-center justify-center text-center space-y-3 shadow-xs",
        className
      )}
    >
      <div className="size-10 rounded-lg border border-destructive/20 bg-destructive-subtle text-destructive flex items-center justify-center">
        <AlertCircle className="size-5" />
      </div>

      <div className="space-y-1 max-w-md">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {onRetry && (
        <Button type="button" size="sm" variant="outline" onClick={onRetry} className="gap-1.5">
          <RotateCcw className="size-4" />
          <span>{retryLabel}</span>
        </Button>
      )}
    </div>
  )
}

