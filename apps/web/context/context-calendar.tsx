"use client"

import React, { createContext, useContext, useState, useMemo, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { CalendarEventItem, CalendarViewType } from "@/types/agenda"
import { useCalendarEvents } from "@/hooks/agenda/use-calendar-events"
import { useAgendaStore } from "@/store/agenda-store"
import { filterByVisibleCategories } from "@/lib/agenda/event-categories"

const VIEWS: CalendarViewType[] = ["month", "week", "day", "agenda", "year"]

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

/** `YYYY-MM-DD` en la zona local (no en UTC). */
function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const viewParam = searchParams.get("view") as CalendarViewType | null

  const currentDate = useAgendaStore((st) => st.currentDate)
  const setCurrentDate = useAgendaStore((st) => st.setCurrentDate)
  const hiddenCategoryIds = useAgendaStore((st) => st.hiddenCategoryIds)
  const viewMode = useAgendaStore((st) => st.viewMode)
  const setViewMode = useAgendaStore((st) => st.setViewMode)

  // La vista guardada se carga una vez en el navegador (la semanal es la de inicio).
  useEffect(() => {
    void useAgendaStore.persist.rehydrate()
  }, [])

  // Sincronizar automáticamente si cambia el parámetro ?view= en la URL
  useEffect(() => {
    if (viewParam && VIEWS.includes(viewParam)) {
      setViewMode(viewParam)
    }
  }, [viewParam])

  const [isUnified, setIsUnified] = useState(false)
  const [selectedType, setSelectedType] = useState<number>(0)
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null)

  // Drawer / Modals State
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventItem | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const isFormOpen = useAgendaStore((st) => st.isFormOpen)
  const editingEvent = useAgendaStore((st) => st.editingEvent)
  const formInitialDate = useAgendaStore((st) => st.formInitialDate)
  const openForm = useAgendaStore((st) => st.openForm)
  const closeForm = useAgendaStore((st) => st.closeForm)
  const setIsFormOpen = (open: boolean) => (open ? openForm({ event: editingEvent, date: formInitialDate }) : closeForm())
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null)

  // Rango UTC de la consulta: el año completo en la vista anual; en las demás, el mes con margen.
  const { fromUtc, toUtc } = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    if (viewMode === "year") {
      return {
        fromUtc: new Date(year, 0, 1, 0, 0, 0).toISOString(),
        toUtc: new Date(year, 11, 31, 23, 59, 59).toISOString(),
      }
    }
    const from = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0))
    const to = new Date(Date.UTC(year, month + 2, 0, 23, 59, 59))
    return { fromUtc: from.toISOString(), toUtc: to.toISOString() }
  }, [currentDate, viewMode])

  // Hook de consulta de eventos
  const { data: allEvents = [], isLoading, refetch } = useCalendarEvents({
    fromUtc,
    toUtc,
    type: selectedType || undefined,
    teamId: selectedTeamId || undefined,
    isUnified,
  })

  const events = useMemo(() => filterByVisibleCategories(allEvents, hiddenCategoryIds), [allEvents, hiddenCategoryIds])

  // Formato localizado de la fecha en la cabecera
  const currentDateLabel = useMemo(() => {
    if (viewMode === "year") return String(currentDate.getFullYear())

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
    if (viewMode === "year") {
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
    if (viewMode === "year") {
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
      const [year, month, day] = parts
      if (year && month && day) setCurrentDate(new Date(year, month - 1, day))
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
    openForm({ event: null, date: dateStr || toDateStr(currentDate) })
  }

  const openEditEvent = (evt: CalendarEventItem) => {
    setIsDetailOpen(false)
    openForm({ event: evt })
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

