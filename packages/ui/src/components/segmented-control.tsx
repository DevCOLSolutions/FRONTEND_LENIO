"use client"

import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export interface SegmentedOption<T extends string> {
  value: T
  label: React.ReactNode
  count?: number
  disabled?: boolean
}

export interface SegmentedControlProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  options: SegmentedOption<T>[]
  ariaLabel?: string
  className?: string
}

export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel = "Filtro",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      data-slot="segmented-control"
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center p-0.5 rounded-lg border border-border bg-muted/40",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={option.disabled}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "disabled:pointer-events-none disabled:opacity-50",
              active
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>{option.label}</span>
            {typeof option.count === "number" && (
              <span className="text-muted-foreground font-normal">
                ({option.count})
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

