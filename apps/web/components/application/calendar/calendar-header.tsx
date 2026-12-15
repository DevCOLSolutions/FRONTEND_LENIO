"use client"

import React from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Label } from "@workspace/ui/components/label"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { ChevronLeft, ChevronRight, List, RefreshCw } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import type { CalendarViewType } from "@/types/agenda"

const VIEW_OPTIONS: { value: CalendarViewType; label: string }[] = [
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
  { value: "year", label: "Año" },
]

export const CalendarHeader: React.FC = () => {
  const {
    currentDateLabel,
    viewMode,
    setViewMode,
    handlePrev,
    handleNext,
    handleToday,
    isUnified,
    setIsUnified,
    isLoading,
    refetch,
  } = useCalendarContext()

  return (
    <div className="flex shrink-0 flex-col justify-between gap-3 border-b border-border bg-background p-4 xl:flex-row xl:items-center">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Agenda</h1>
          <p className="text-xs text-muted-foreground">{currentDateLabel}</p>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon-sm" onClick={handlePrev} aria-label="Anterior">
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday}>
            Hoy
          </Button>
          <Button variant="outline" size="icon-sm" onClick={handleNext} aria-label="Siguiente">
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => refetch()} aria-label="Actualizar eventos" title="Actualizar eventos">
            <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 xl:justify-end">
        <div className="flex items-center gap-2">
          <Switch id="agenda-unified" checked={isUnified} onCheckedChange={setIsUnified} />
          <Label htmlFor="agenda-unified" className="cursor-pointer text-sm font-normal text-muted-foreground">
            Todos mis espacios
          </Label>
        </div>

        <SegmentedControl
          ariaLabel="Vista de la agenda"
          // La vista diaria y la de lista no están en el selector: ninguna pestaña queda marcada.
          value={VIEW_OPTIONS.some((o) => o.value === viewMode) ? viewMode : ("" as CalendarViewType)}
          onValueChange={setViewMode}
          options={VIEW_OPTIONS}
        />

        <Button
          variant={viewMode === "agenda" ? "secondary" : "outline"}
          size="sm"
          aria-pressed={viewMode === "agenda"}
          onClick={() => setViewMode(viewMode === "agenda" ? "week" : "agenda")}
        >
          <List className="size-4" />
          Ver en lista
        </Button>
      </div>
    </div>
  )
}
