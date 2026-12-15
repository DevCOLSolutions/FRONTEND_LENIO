"use client"

import React from "react"
import { CalendarProvider, useCalendarContext } from "@/context/context-calendar"
import { CalendarHeader } from "./calendar-header"
import { MonthView } from "./month-view"
import { WeekView } from "./week-view"
import { DayView } from "./day-view"
import { AgendaListView } from "./agenda-list-view"
import { YearView } from "./year-view"
import { EventDetailDrawer } from "./event-detail-drawer"
import { EventFormModal } from "./event-form-modal"
import { DeleteEventDialog } from "./delete-event-dialog"

function CalendarContent() {
  const { viewMode } = useCalendarContext()

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-background">
      {/* 1. Header con Navegación, Vistas y Filtros */}
      <CalendarHeader />

      {/* 2. Vista activa (mes, semana, día, lista o año) */}
      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div className={viewMode === "year" ? "flex min-h-0 flex-1 flex-col" : "flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-card"}>
          {viewMode === "month" && <MonthView />}
          {viewMode === "week" && <WeekView />}
          {viewMode === "day" && <DayView />}
          {viewMode === "agenda" && <AgendaListView />}
          {viewMode === "year" && <YearView />}
        </div>
      </div>

      {/* 3. Detalle del evento */}
      <EventDetailDrawer />

      {/* 4. Crear o editar */}
      <EventFormModal />

      {/* 5. Confirmar eliminación */}
      <DeleteEventDialog />
    </div>
  )
}

export function CalendarView() {
  return (
    <CalendarProvider>
      <CalendarContent />
    </CalendarProvider>
  )
}

export default CalendarView
