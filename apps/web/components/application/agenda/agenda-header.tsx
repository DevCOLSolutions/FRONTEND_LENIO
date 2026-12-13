"use client"

import React from "react"
import { ViewMode, GoogleCalendarSettings } from "./types"
import { Button } from "@workspace/ui/components/button"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Settings2 } from "lucide-react"

interface AgendaHeaderProps {
  currentDateLabel: string
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onOpenAddEvent: () => void
  onOpenGoogleModal: () => void
  googleSettings: GoogleCalendarSettings
}

export const AgendaHeader: React.FC<AgendaHeaderProps> = ({
  currentDateLabel,
  viewMode,
  onViewModeChange,
  onPrev,
  onNext,
  onToday,
  onOpenAddEvent,
  onOpenGoogleModal,
  googleSettings,
}) => {
  return (
    <div className="p-4 border-b border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
      {/* Title & Navigation Controls */}
      <div className="flex items-center gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight flex items-center gap-2">
            <CalendarIcon className="size-5 text-muted-foreground" />
            <span>Agenda</span>
          </h2>
          <p className="text-xs text-muted-foreground font-medium">{currentDateLabel}</p>
        </div>

        <div className="flex items-center gap-1 bg-muted/40 border border-border p-0.5 rounded-lg">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onPrev}
            aria-label="Periodo anterior"
            title="Anterior"
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onToday}
            className="h-7 px-2.5 text-xs font-medium text-foreground"
          >
            Hoy
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onNext}
            aria-label="Periodo siguiente"
            title="Siguiente"
            className="text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* Right Action Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <SegmentedControl
          value={viewMode}
          onValueChange={onViewModeChange}
          ariaLabel="Modo de vista de agenda"
          options={[
            { value: "month", label: "Mes" },
            { value: "week", label: "Semana" },
          ]}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenGoogleModal}
          className="gap-1.5"
        >
          <Settings2 className="size-4 text-muted-foreground" />
          <span className="hidden md:inline">Google Calendar</span>
          <span
            className={
              googleSettings.isConnected
                ? "size-2 rounded-full bg-success shrink-0"
                : "size-2 rounded-full bg-warning shrink-0"
            }
            title={googleSettings.isConnected ? "Conectado" : "No conectado"}
          />
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onOpenAddEvent}
          className="gap-1.5"
        >
          <Plus className="size-4" />
          <span>Nuevo evento</span>
        </Button>
      </div>
    </div>
  )
}
