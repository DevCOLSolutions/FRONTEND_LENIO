"use client"

import React from "react"
import { CalendarProvider, useCalendarContext } from "@/context/context-calendar"
import { CalendarHeader } from "./calendar-header"
import { MonthView } from "./month-view"
import { WeekView } from "./week-view"
import { DayView } from "./day-view"
import { AgendaListView } from "./agenda-list-view"
import { AcademicCalendarView } from "./academic-calendar-view"
import { EventDetailDrawer } from "./event-detail-drawer"
import { EventFormModal } from "./event-form-modal"
import { DeleteEventDialog } from "./delete-event-dialog"

function CalendarContent() {
  const { viewMode } = useCalendarContext()

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-background">
      {/* 1. Header con Navegación, Vistas y Filtros */}
      <CalendarHeader />

      {/* 2. Vista Activa (Mes, Semana, Día, Agenda, Académico) */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {viewMode === "month" && <MonthView />}
        {viewMode === "week" && <WeekView />}
        {viewMode === "day" && <DayView />}
        {viewMode === "agenda" && <AgendaListView />}
        {viewMode === "academic" && <AcademicCalendarView />}
      </div>

      {/* 3. Panel Lateral de Detalle y RSVP (solo en vistas de eventos regulares) */}
      {viewMode !== "academic" && <EventDetailDrawer />}

      {/* 4. Modal de Creación / Edición (solo en vistas de eventos regulares) */}
      {viewMode !== "academic" && <EventFormModal />}

      {/* 5. Diálogo de Confirmación de Eliminación */}
      {viewMode !== "academic" && <DeleteEventDialog />}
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
