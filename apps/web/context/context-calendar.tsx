"use client"

import React, { createContext, useContext, useState, useMemo, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { CalendarEventItem, CalendarViewType } from "@/types/agenda"
import { useCalendarEvents } from "@/hooks/agenda/use-calendar-events"

interface CalendarContextValue {
  // Fecha y Navegación
  currentDate: Date
  setCurrentDate: (d: Date) => void
  currentDateLabel: string
  handlePrev: () => void
  handleNext: () => void
  handleToday: () => void
  handleSelectDate: (d: Date | string) => void

  // Vista
  viewMode: CalendarViewType
  setViewMode: (v: CalendarViewType) => void

  // Modo Unificado vs Workspace
  isUnified: boolean
  setIsUnified: (u: boolean) => void

  // Filtros
  selectedType: number
  setSelectedType: (t: number) => void
  selectedTeamId: string | null
  setSelectedTeamId: (teamId: string | null) => void

  // Datos
  events: CalendarEventItem[]
  isLoading: boolean
  refetch: () => void

  // Detalle de evento
  selectedEvent: CalendarEventItem | null
  setSelectedEvent: (evt: CalendarEventItem | null) => void
  isDetailOpen: boolean
  setIsDetailOpen: (open: boolean) => void
  openDetail: (evt: CalendarEventItem) => void

  // Formulario Crear / Editar
  isFormOpen: boolean
  setIsFormOpen: (open: boolean) => void
  editingEvent: CalendarEventItem | null
  formInitialDate: string | null
  openCreateEvent: (dateStr?: string) => void
  openEditEvent: (evt: CalendarEventItem) => void

  // Diálogo de eliminación
  isDeleteOpen: boolean
  setIsDeleteOpen: (open: boolean) => void
  deletingEventId: string | null
  openDelete: (eventId: string) => void
}

const CalendarContext = createContext<CalendarContextValue | null>(null)

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const viewParam = searchParams.get("view") as CalendarViewType | null

  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 7, 11)) // Aug 11, 2026
  const [viewMode, setViewMode] = useState<CalendarViewType>(() => {
    if (viewParam && ["month", "week", "day", "agenda", "academic"].includes(viewParam)) {
      return viewParam
    }
    return "month"
  })

  // Sincronizar automáticamente si cambia el parámetro ?view= en la URL
  useEffect(() => {
    if (viewParam && ["month", "week", "day", "agenda", "academic"].includes(viewParam)) {
      setViewMode(viewParam)
    }
  }, [viewParam])

  const [isUnified, setIsUnified] = useState(false)
  const [selectedType, setSelectedType] = useState<number>(0)
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null)

  // Drawer / Modals State
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<CalendarEventItem | null>(null)
  const [formInitialDate, setFormInitialDate] = useState<string | null>(null)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null)

  // Calcular rango temporal UTC para la consulta
  const { fromUtc, toUtc } = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    // Margen amplio para cubrir la cuadrícula (mes anterior y posterior)
    const from = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0))
    const to = new Date(Date.UTC(year, month + 2, 0, 23, 59, 59))

    return {
      fromUtc: from.toISOString(),
      toUtc: to.toISOString(),
    }
  }, [currentDate])

  // Hook de consulta de eventos
  const { data: events = [], isLoading, refetch } = useCalendarEvents({
    fromUtc,
    toUtc,
    type: selectedType || undefined,
    teamId: selectedTeamId || undefined,
    isUnified,
  })

  // Formato localizado de la fecha en la cabecera
  const currentDateLabel = useMemo(() => {
    if (viewMode === "academic") {
      return `Calendario Institucional • Año ${currentDate.getFullYear()}`
    }

    if (viewMode === "day") {
      return currentDate.toLocaleDateString("es-ES", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    }

    const label = currentDate.toLocaleDateString("es-ES", {
      month: "long",
      year: "numeric",
    })
    return label.charAt(0).toUpperCase() + label.slice(1)
  }, [currentDate, viewMode])

  // Navegación Temporal
  const handlePrev = () => {
    const d = new Date(currentDate)
    if (viewMode === "academic") {
      d.setFullYear(d.getFullYear() - 1)
    } else if (viewMode === "month" || viewMode === "agenda") {
      d.setMonth(d.getMonth() - 1)
    } else if (viewMode === "week") {
      d.setDate(d.getDate() - 7)
    } else if (viewMode === "day") {
      d.setDate(d.getDate() - 1)
    }
    setCurrentDate(d)
  }

  const handleNext = () => {
    const d = new Date(currentDate)
    if (viewMode === "academic") {
      d.setFullYear(d.getFullYear() + 1)
    } else if (viewMode === "month" || viewMode === "agenda") {
      d.setMonth(d.getMonth() + 1)
    } else if (viewMode === "week") {
      d.setDate(d.getDate() + 7)
    } else if (viewMode === "day") {
      d.setDate(d.getDate() + 1)
    }
    setCurrentDate(d)
  }

  const handleToday = () => {
    setCurrentDate(new Date())
  }

  const handleSelectDate = (d: Date | string) => {
    if (typeof d === "string") {
      const parts = d.split("-").map(Number)
      const year = parts[0] ?? 2026
      const month = parts[1] ?? 8
      const day = parts[2] ?? 11
      setCurrentDate(new Date(year, month - 1, day))
    } else {
      setCurrentDate(d)
    }
  }

  // Acciones de Modales
  const openDetail = (evt: CalendarEventItem) => {
    setSelectedEvent(evt)
    setIsDetailOpen(true)
  }

  const openCreateEvent = (dateStr?: string) => {
    setEditingEvent(null)
    setFormInitialDate(dateStr || currentDate.toISOString().split("T")[0] || null)
    setIsFormOpen(true)
  }

  const openEditEvent = (evt: CalendarEventItem) => {
    setEditingEvent(evt)
    setIsDetailOpen(false)
    setIsFormOpen(true)
  }

  const openDelete = (eventId: string) => {
    setDeletingEventId(eventId)
    setIsDetailOpen(false)
    setIsDeleteOpen(true)
  }

  return (
    <CalendarContext.Provider
      value={{
        currentDate,
        setCurrentDate,
        currentDateLabel,
        handlePrev,
        handleNext,
        handleToday,
        handleSelectDate,
        viewMode,
        setViewMode,
        isUnified,
        setIsUnified,
        selectedType,
        setSelectedType,
        selectedTeamId,
        setSelectedTeamId,
        events,
        isLoading,
        refetch,
        selectedEvent,
        setSelectedEvent,
        isDetailOpen,
        setIsDetailOpen,
        openDetail,
        isFormOpen,
        setIsFormOpen,
        editingEvent,
        formInitialDate,
        openCreateEvent,
        openEditEvent,
        isDeleteOpen,
        setIsDeleteOpen,
        deletingEventId,
        openDelete,
      }}
    >
      {children}
    </CalendarContext.Provider>
  )
}

export function useCalendarContext() {
  const ctx = useContext(CalendarContext)
  if (!ctx) throw new Error("useCalendarContext debe usarse dentro de CalendarProvider")
  return ctx
}

