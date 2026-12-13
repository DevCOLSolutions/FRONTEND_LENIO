"use client"

import React, { useState, useMemo, useEffect, useCallback, memo } from "react"
import { useSearchParams, useRouter, useParams } from "next/navigation"
import {
  CalendarDays,
  Plus,
  Trash2,
  Layers,
  Palmtree,
  CalendarCheck,
  Sparkles,
  Filter,
  Info,
  Calendar as CalendarIcon,
  Clock,
  BookOpen,
  ArrowRight,
  X,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import { useAcademicYears, useAcademicYearPeriods, calculateEstimatedWeeks } from "@/hooks/academic/use-academic-years"
import type { AcademicYear, AcademicPeriodItem } from "@/types/academic-year"

export interface CustomAcademicEvent {
  id: string
  title: string
  type: "recess" | "pedagogical" | "report_cards" | "holiday" | "other"
  startDate: string // YYYY-MM-DD
  endDate: string // YYYY-MM-DD
  description?: string
}

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
]

const WEEKDAY_HEADERS = ["L", "M", "M", "J", "V", "S", "D"]

// Paleta semántica de colores de periodos
const PERIOD_COLOR_SCHEMES = [
  {
    bg: "bg-blue-500/15 text-blue-900 dark:text-blue-200 border-blue-400/30",
    activeDot: "bg-blue-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300",
  },
  {
    bg: "bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-emerald-400/30",
    activeDot: "bg-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  {
    bg: "bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-400/30",
    activeDot: "bg-amber-600",
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300",
  },
  {
    bg: "bg-purple-500/15 text-purple-900 dark:text-purple-200 border-purple-400/30",
    activeDot: "bg-purple-600",
    badge: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300",
  },
  {
    bg: "bg-teal-500/15 text-teal-900 dark:text-teal-200 border-teal-400/30",
    activeDot: "bg-teal-600",
    badge: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300",
  },
]

function formatShortSpan(dateStr: string | undefined): string {
  if (!dateStr) return ""
  try {
    const parts = dateStr.split("-")
    const month = parts[1]
    const day = parts[2]
    if (!month || !day) return dateStr
    const mIdx = parseInt(month, 10) - 1
    const names = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
    return `${parseInt(day, 10)} ${names[mIdx] || month}`
  } catch {
    return dateStr
  }
}

interface DayMeta {
  periodId?: string
  period?: AcademicPeriodItem
  periodColor?: (typeof PERIOD_COLOR_SCHEMES)[0]
  isPeriodStart?: boolean
  isPeriodEnd?: boolean
  deadlinePeriod?: AcademicPeriodItem
  customEvt?: CustomAcademicEvent
  description: string
}

// -------------------------------------------------------------------------------------------------
// Sub-componente Modal para Crear Evento / Receso
// -------------------------------------------------------------------------------------------------
interface AddEventDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (event: Omit<CustomAcademicEvent, "id">) => void
  defaultStartDate?: string
  defaultEndDate?: string
}

function AddEventModal({
  open,
  onOpenChange,
  onSave,
  defaultStartDate = "",
  defaultEndDate = "",
}: AddEventDialogProps) {
  const [title, setTitle] = useState("")
  const [type, setType] = useState<CustomAcademicEvent["type"]>("recess")
  const [startDate, setStartDate] = useState(defaultStartDate)
  const [endDate, setEndDate] = useState(defaultEndDate)
  const [description, setDescription] = useState("")

  useEffect(() => {
    if (open) {
      setStartDate(defaultStartDate)
      setEndDate(defaultEndDate || defaultStartDate)
      setTitle("")
      setDescription("")
      setType("recess")
    }
  }, [open, defaultStartDate, defaultEndDate])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      sileo.error({ title: "Título requerido", description: "Ingresa el nombre del evento o receso." })
      return
    }
    if (!startDate || !endDate) {
      sileo.error({ title: "Fechas requeridas", description: "Selecciona fecha de inicio y fin." })
      return
    }
    if (startDate > endDate) {
      sileo.error({ title: "Fechas inválidas", description: "La fecha de inicio no puede ser posterior a la fecha final." })
      return
    }

    onSave({
      title: title.trim(),
      type,
      startDate,
      endDate,
      description: description.trim() || undefined,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background rounded-lg border border-border p-5 shadow-lg">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CalendarDays className="size-4 text-primary" />
            <span>Añadir Evento o Receso Escolar</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Programa periodos de receso vacacional, jornadas docentes o eventos institucionales.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground">
              Tipo de evento <span className="text-destructive">*</span>
            </Label>
            <Select value={type} onValueChange={(val) => setType(val as CustomAcademicEvent["type"])}>
              <SelectTrigger className="bg-muted/30 border-border rounded-lg">
                <SelectValue placeholder="Seleccionar tipo" />
              </SelectTrigger>
              <SelectContent className="bg-background">
                <SelectItem value="recess" className="text-xs cursor-pointer">
                  Receso escolar / Vacaciones
                </SelectItem>
                <SelectItem value="pedagogical" className="text-xs cursor-pointer">
                  Jornada pedagógica / Docente
                </SelectItem>
                <SelectItem value="report_cards" className="text-xs cursor-pointer">
                  Entrega de boletines / Informes
                </SelectItem>
                <SelectItem value="holiday" className="text-xs cursor-pointer">
                  Feriado o Día cívico
                </SelectItem>
                <SelectItem value="other" className="text-xs cursor-pointer">
                  Otro evento institucional
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground">
              Nombre del evento <span className="text-destructive">*</span>
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Vacaciones de mitad de año, Semana Santa, Jornada pedagógica"
              className="bg-muted/30 border-border rounded-lg"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">
                Fecha inicio <span className="text-destructive">*</span>
              </Label>
              <DatePicker
                value={startDate}
                onChange={setStartDate}
                placeholder="Inicio"
                className="w-full text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-foreground">
                Fecha fin <span className="text-destructive">*</span>
              </Label>
              <DatePicker
                value={endDate}
                onChange={setEndDate}
                placeholder="Fin"
                className="w-full text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground">
              Descripción o notas <span className="text-xs text-muted-foreground font-normal">(opcional)</span>
            </Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Observaciones adicionales"
              className="bg-muted/30 border-border rounded-lg"
            />
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-xs cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              className="text-xs bg-primary text-primary-foreground cursor-pointer"
            >
              Guardar evento
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// -------------------------------------------------------------------------------------------------
// Sub-componente Tarjeta de Mes Memoizada (Rendimiento 60 FPS con tooltips nativos)
// -------------------------------------------------------------------------------------------------
interface MonthCardProps {
  monthIndex: number
  monthName: string
  yearNumber: number
  days: { dateStr: string; dayNum: number; isPadding?: boolean }[]
  dayMetaMap: Map<string, DayMeta>
  selectedFilter: string
  onDayClick: (dateStr: string) => void
}

const MonthCard = memo(function MonthCard({
  monthName,
  yearNumber,
  days,
  dayMetaMap,
  selectedFilter,
  onDayClick,
}: MonthCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-3 space-y-2 flex flex-col shadow-2xs select-none">
      {/* Cabecera del mes */}
      <div className="flex items-center justify-between border-b border-border/60 pb-1.5 px-0.5">
        <span className="text-xs font-bold text-foreground">{monthName}</span>
        <span className="text-[10px] font-mono text-muted-foreground/60">{yearNumber}</span>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-semibold text-muted-foreground/70">
        {WEEKDAY_HEADERS.map((h, idx) => (
          <div key={idx} className="py-0.5">
            {h}
          </div>
        ))}
      </div>

      {/* Cuadrícula de días */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((d) => {
          if (d.isPadding) {
            return <div key={d.dateStr} className="h-6 w-full" />
          }

          const meta = dayMetaMap.get(d.dateStr)

          let cellClass = "bg-transparent text-foreground hover:bg-muted/60"

          if (meta?.customEvt) {
            if (meta.customEvt.type === "recess") {
              cellClass =
                "bg-rose-500/20 text-rose-900 dark:text-rose-200 font-semibold border border-rose-400/40 hover:bg-rose-500/30"
            } else if (meta.customEvt.type === "pedagogical") {
              cellClass =
                "bg-cyan-500/20 text-cyan-900 dark:text-cyan-200 font-semibold border border-cyan-400/40 hover:bg-cyan-500/30"
            } else {
              cellClass =
                "bg-indigo-500/20 text-indigo-900 dark:text-indigo-200 font-semibold border border-indigo-400/40 hover:bg-indigo-500/30"
            }
          } else if (meta?.period) {
            const color = meta.periodColor || PERIOD_COLOR_SCHEMES[0]!
            cellClass = cn(color.bg, "border hover:opacity-90 font-medium")
          }

          const isDeadline = Boolean(meta?.deadlinePeriod)

          // Lógica de filtrado de periodos
          let isDimmed = false
          if (selectedFilter !== "all") {
            if (selectedFilter === "recess") {
              isDimmed = !meta?.customEvt
            } else {
              // Filtrando por ID de periodo específico
              isDimmed = meta?.periodId !== selectedFilter
            }
          }

          return (
            <button
              key={d.dateStr}
              type="button"
              onClick={() => onDayClick(d.dateStr)}
              title={meta?.description || `${d.dayNum} de ${monthName}`}
              className={cn(
                "h-6 w-full rounded flex items-center justify-center text-[11px] cursor-pointer transition-all relative font-mono",
                cellClass,
                isDeadline && "ring-2 ring-amber-500 font-bold",
                isDimmed && "opacity-20 grayscale",
                !isDimmed && selectedFilter !== "all" && "ring-1 ring-primary/60 font-semibold shadow-xs"
              )}
            >
              <span>{d.dayNum}</span>
              {isDeadline && (
                <span className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-amber-500" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
})

// -------------------------------------------------------------------------------------------------
// Componente Principal de Vista de Calendario Académico Institucional
// -------------------------------------------------------------------------------------------------
export function AcademicCalendarView() {
  const router = useRouter()
  const { nanoId } = useParams<{ nanoId: string }>()
  const searchParams = useSearchParams()
  const initialYearId = searchParams.get("yearId")

  const { years, isLoading: isYearsLoading } = useAcademicYears()

  // Seleccionar año académico: del searchParam, o el activo, o el primero disponible
  const [selectedYearId, setSelectedYearId] = useState<string>("")

  useEffect(() => {
    if (years.length > 0) {
      if (initialYearId && years.some((y) => y.id === initialYearId)) {
        setSelectedYearId(initialYearId)
      } else if (!selectedYearId || !years.some((y) => y.id === selectedYearId)) {
        const active = years.find((y) => y.isCurrentActive)
        setSelectedYearId(active?.id || years[0]?.id || "")
      }
    }
  }, [years, initialYearId, selectedYearId])

  const currentYear = useMemo(() => {
    return years.find((y) => y.id === selectedYearId) || years[0] || null
  }, [years, selectedYearId])

  // Obtener periodos del año académico seleccionado
  const { periods: apiPeriods, isLoading: isPeriodsLoading } = useAcademicYearPeriods(currentYear?.id || "")

  const periods: AcademicPeriodItem[] = useMemo(() => {
    if (apiPeriods && apiPeriods.length > 0) return apiPeriods
    if (currentYear?.temporality?.periods && currentYear.temporality.periods.length > 0) {
      return currentYear.temporality.periods
    }
    return []
  }, [apiPeriods, currentYear])

  // Filtro de periodo activo: "all" | "recess" | periodId
  const [selectedFilter, setSelectedFilter] = useState<string>("all")

  // Eventos personalizados (recesos, semanas pedagógicas)
  const [customEvents, setCustomEvents] = useState<CustomAcademicEvent[]>([])
  const [isAddEventOpen, setIsAddEventOpen] = useState(false)
  const [selectedDateForNewEvent, setSelectedDateForNewEvent] = useState<string>("")

  const baseYearNumber = currentYear?.yearNumber || new Date().getFullYear()

  // Cargar eventos guardados de localStorage
  useEffect(() => {
    if (!currentYear?.id || typeof window === "undefined") return
    const stored = localStorage.getItem(`lenio_academic_events_${currentYear.id}`)
    if (stored) {
      try {
        setCustomEvents(JSON.parse(stored))
        return
      } catch {}
    }

    // Si no hay eventos guardados, detectar recesos entre periodos
    const defaultRecesses: CustomAcademicEvent[] = []
    const sorted = [...periods].sort((a, b) => a.periodNumber - b.periodNumber)
    for (let i = 0; i < sorted.length - 1; i++) {
      const curr = sorted[i]
      const next = sorted[i + 1]
      if (curr?.endDate && next?.startDate) {
        const dEnd = new Date(curr.endDate)
        const dStart = new Date(next.startDate)
        const diffDays = Math.round((dStart.getTime() - dEnd.getTime()) / (1000 * 60 * 60 * 24))
        if (diffDays > 2) {
          const gapStart = new Date(dEnd)
          gapStart.setDate(gapStart.getDate() + 1)
          const gapEnd = new Date(dStart)
          gapEnd.setDate(gapEnd.getDate() - 1)
          const isMidYear = gapStart.getMonth() >= 5 && gapStart.getMonth() <= 7
          defaultRecesses.push({
            id: `recess_auto_${i}`,
            title: isMidYear
              ? "Vacaciones de mitad de año / Receso escolar"
              : `Receso escolar (${curr.name} – ${next.name})`,
            type: "recess",
            startDate: gapStart.toISOString().split("T")[0] || "",
            endDate: gapEnd.toISOString().split("T")[0] || "",
            description: "Periodo institucional de descanso escolar.",
          })
        }
      }
    }
    if (defaultRecesses.length > 0) {
      setCustomEvents(defaultRecesses)
    }
  }, [currentYear?.id, periods])

  const saveCustomEvents = useCallback(
    (events: CustomAcademicEvent[]) => {
      setCustomEvents(events)
      if (currentYear?.id && typeof window !== "undefined") {
        localStorage.setItem(`lenio_academic_events_${currentYear.id}`, JSON.stringify(events))
      }
    },
    [currentYear?.id]
  )

  const handleCreateEvent = (eventData: Omit<CustomAcademicEvent, "id">) => {
    const newEvt: CustomAcademicEvent = {
      ...eventData,
      id: `evt_${Date.now()}`,
    }
    const updated = [...customEvents, newEvt]
    saveCustomEvents(updated)
    sileo.success({
      title: "Evento programado",
      description: `Se añadió "${newEvt.title}" al calendario académico.`,
    })
  }

  const handleDeleteEvent = (id: string) => {
    const updated = customEvents.filter((ev) => ev.id !== id)
    saveCustomEvents(updated)
    sileo.success({ title: "Evento eliminado", description: "Se retiró el evento del calendario." })
  }

  // Pre-cálculo O(1) de fechas hash Map
  const dayMetaMap = useMemo(() => {
    const map = new Map<string, DayMeta>()

    // 1. Periodos oficiales
    periods.forEach((p, idx) => {
      const scheme = PERIOD_COLOR_SCHEMES[idx % PERIOD_COLOR_SCHEMES.length] || PERIOD_COLOR_SCHEMES[0]!
      if (p.startDate && p.endDate) {
        const start = new Date(p.startDate + "T00:00:00")
        const end = new Date(p.endDate + "T00:00:00")
        const curr = new Date(start)
        while (curr <= end) {
          const y = curr.getFullYear()
          const m = String(curr.getMonth() + 1).padStart(2, "0")
          const d = String(curr.getDate()).padStart(2, "0")
          const dStr = `${y}-${m}-${d}`

          map.set(dStr, {
            periodId: p.id,
            period: p,
            periodColor: scheme,
            isPeriodStart: dStr === p.startDate,
            isPeriodEnd: dStr === p.endDate,
            description: `${p.name} (${p.weightPercentage}%)`,
          })
          curr.setDate(curr.getDate() + 1)
        }
      }

      // Límite de notas
      if (p.gradingDeadline) {
        const existing = map.get(p.gradingDeadline)
        map.set(p.gradingDeadline, {
          ...existing,
          deadlinePeriod: p,
          description: existing
            ? `${existing.description} • Límite digitación de notas`
            : `Límite digitación de notas: ${p.name}`,
        })
      }
    })

    // 2. Eventos personalizados (recesos, vacaciones, jornadas pedagógicas)
    customEvents.forEach((ev) => {
      if (ev.startDate && ev.endDate) {
        const start = new Date(ev.startDate + "T00:00:00")
        const end = new Date(ev.endDate + "T00:00:00")
        const curr = new Date(start)
        while (curr <= end) {
          const y = curr.getFullYear()
          const m = String(curr.getMonth() + 1).padStart(2, "0")
          const d = String(curr.getDate()).padStart(2, "0")
          const dStr = `${y}-${m}-${d}`

          const existing = map.get(dStr)
          map.set(dStr, {
            ...existing,
            customEvt: ev,
            description: ev.title + (existing ? ` • ${existing.description}` : ""),
          })
          curr.setDate(curr.getDate() + 1)
        }
      }
    })

    return map
  }, [periods, customEvents])

  // Estructura fija de los 12 meses
  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, monthIdx) => {
      const firstDay = new Date(baseYearNumber, monthIdx, 1)
      const lastDay = new Date(baseYearNumber, monthIdx + 1, 0)
      const totalDays = lastDay.getDate()

      let startDayOfWeek = firstDay.getDay() - 1
      if (startDayOfWeek === -1) startDayOfWeek = 6

      const days: { dateStr: string; dayNum: number; isPadding?: boolean }[] = []

      for (let i = 0; i < startDayOfWeek; i++) {
        days.push({ dateStr: `pad-${monthIdx}-${i}`, dayNum: 0, isPadding: true })
      }

      for (let day = 1; day <= totalDays; day++) {
        const mStr = String(monthIdx + 1).padStart(2, "0")
        const dStr = String(day).padStart(2, "0")
        days.push({ dateStr: `${baseYearNumber}-${mStr}-${dStr}`, dayNum: day, isPadding: false })
      }

      return {
        monthIndex: monthIdx,
        monthName: MONTH_NAMES[monthIdx]!,
        yearNumber: baseYearNumber,
        days,
      }
    })
  }, [baseYearNumber])

  const handleDayClick = useCallback((dateStr: string) => {
    setSelectedDateForNewEvent(dateStr)
    setIsAddEventOpen(true)
  }, [])

  const handleOpenAddGeneric = useCallback(() => {
    setSelectedDateForNewEvent("")
    setIsAddEventOpen(true)
  }, [])

  // Estado si no hay ciclos lectivos configurados
  if (!isYearsLoading && years.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background space-y-4">
        <div className="size-12 rounded-lg border border-border bg-muted/20 flex items-center justify-center text-muted-foreground">
          <CalendarIcon className="size-6 text-muted-foreground" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="text-sm font-semibold text-foreground">No hay años escolares creados</h3>
          <p className="text-xs text-muted-foreground">
            Para visualizar el calendario académico institucional, crea y configura un año escolar en el módulo académico.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => router.push(`/w/${nanoId}/academic`)}
          className="text-xs gap-1.5 cursor-pointer"
        >
          <BookOpen className="size-3.5" />
          <span>Ir a Años Escolares</span>
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    )
  }

  // Nombre y datos del filtro activo
  const activeFilteredPeriod = periods.find((p) => p.id === selectedFilter)

  return (
    <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-background">
      {/* ----------------------------------------------------------------------------------------- */}
      {/* SIDEBAR VERTICAL IZQUIERDO: Indicadores, Filtros de Periodos y Eventos                    */}
      {/* ----------------------------------------------------------------------------------------- */}
      <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-border bg-muted/15 flex flex-col shrink-0 overflow-y-auto p-4 space-y-4">
        {/* 1. Selector de Año Escolar Institucional */}
        <div className="space-y-1.5 pb-3 border-b border-border/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Año Escolar
            </span>
            {currentYear?.isCurrentActive && (
              <Badge
                variant="outline"
                className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 font-medium"
              >
                Activo
              </Badge>
            )}
          </div>

          <Select value={selectedYearId} onValueChange={setSelectedYearId}>
            <SelectTrigger className="bg-card border-border rounded-lg cursor-pointer font-semibold text-foreground">
              <SelectValue placeholder="Seleccionar ciclo lectivo" />
            </SelectTrigger>
            <SelectContent className="bg-background">
              {years.map((y) => (
                <SelectItem key={y.id} value={y.id} className="text-xs cursor-pointer">
                  {y.name} {y.isCurrentActive ? "• (Activo)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {currentYear && (
            <div className="text-[11px] text-muted-foreground pt-0.5 space-y-0.5">
              <div className="flex items-center justify-between">
                <span>Vigencia:</span>
                <span className="font-medium text-foreground">
                  {formatShortSpan(currentYear.startDate)} al {formatShortSpan(currentYear.endDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Semanas lectivas:</span>
                <span className="font-medium text-foreground">
                  {calculateEstimatedWeeks(currentYear.startDate, currentYear.endDate)} semanas
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 2. Filtro y Lista de Periodos */}
        <div className="space-y-2 pb-3 border-b border-border/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Filter className="size-3 text-muted-foreground" />
              <span>Filtro por Periodo</span>
            </span>
            {selectedFilter !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedFilter("all")}
                className="text-[10px] text-primary hover:underline cursor-pointer font-medium"
              >
                Ver todos
              </button>
            )}
          </div>

          {/* Botón: Ver todos los periodos */}
          <button
            type="button"
            onClick={() => setSelectedFilter("all")}
            className={cn(
              "w-full px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between transition-all cursor-pointer text-left",
              selectedFilter === "all"
                ? "bg-primary text-primary-foreground border-primary font-semibold shadow-xs"
                : "bg-card border-border text-foreground hover:bg-muted/50"
            )}
          >
            <div className="flex items-center gap-2">
              <Layers className="size-3.5 shrink-0" />
              <span>Todos los periodos</span>
            </div>
            <span className="text-[10px] font-mono opacity-80">{periods.length}</span>
          </button>

          {/* Lista de periodos individuales */}
          {periods.length === 0 ? (
            <div className="p-3 text-center border border-dashed border-border rounded-lg bg-card/40 space-y-1.5">
              <p className="text-[11px] text-muted-foreground">Sin estructura de periodos configurada.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/w/${nanoId}/academic`)}
                className="h-6 text-[10px] gap-1 cursor-pointer"
              >
                <span>Configurar en Académico</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-1">
              {periods.map((p, idx) => {
                const scheme = PERIOD_COLOR_SCHEMES[idx % PERIOD_COLOR_SCHEMES.length] || PERIOD_COLOR_SCHEMES[0]!
                const isSelected = selectedFilter === p.id
                const isOpenPeriod = p.status === "open" || p.id === currentYear?.currentPeriod?.id

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedFilter(p.id)}
                    className={cn(
                      "w-full px-2.5 py-1.5 rounded-lg border text-xs flex flex-col gap-1 transition-all cursor-pointer text-left",
                      isSelected
                        ? "bg-card border-primary ring-1 ring-primary shadow-xs"
                        : "bg-card/70 border-border text-foreground hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className={cn("size-2 rounded-full shrink-0", scheme.activeDot)} />
                        <span className="font-semibold truncate">{p.name}</span>
                        {isOpenPeriod && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold uppercase">
                            En curso
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold font-mono opacity-80 shrink-0">
                        {p.weightPercentage}%
                      </span>
                    </div>

                    <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                      <span>
                        {formatShortSpan(p.startDate)} – {formatShortSpan(p.endDate)}
                      </span>
                      {p.gradingDeadline && (
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          Notas: {formatShortSpan(p.gradingDeadline)}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}

              {/* Botón: Solo recesos y vacaciones */}
              <button
                type="button"
                onClick={() => setSelectedFilter("recess")}
                className={cn(
                  "w-full px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between transition-all cursor-pointer text-left mt-1",
                  selectedFilter === "recess"
                    ? "bg-rose-500/15 border-rose-400 text-rose-900 dark:text-rose-200 font-semibold ring-1 ring-rose-400 shadow-xs"
                    : "bg-card border-border text-foreground hover:bg-muted/50"
                )}
              >
                <div className="flex items-center gap-2">
                  <Palmtree className="size-3.5 text-rose-500 shrink-0" />
                  <span>Recesos y vacaciones</span>
                </div>
                <span className="text-[10px] font-mono opacity-80">{customEvents.length}</span>
              </button>
            </div>
          )}
        </div>

        {/* 3. Indicadores y Convenciones Visuales */}
        <div className="space-y-2 pb-3 border-b border-border/70 text-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Info className="size-3 text-muted-foreground" />
            <span>Convenciones del Calendario</span>
          </span>

          <div className="space-y-1.5 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded border border-blue-400/40 bg-blue-500/20 shrink-0" />
              <span>Días lectivos por periodo</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded border border-rose-400/40 bg-rose-500/20 shrink-0" />
              <span>Receso escolar / Vacaciones</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded border border-amber-500 bg-amber-500/20 ring-1 ring-amber-500 shrink-0" />
              <span>Límite de notas (docentes)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded border border-cyan-400/40 bg-cyan-500/20 shrink-0" />
              <span>Jornada pedagógica / Cívico</span>
            </div>
          </div>
        </div>

        {/* 4. Acción Principal y Lista de Eventos Programados */}
        <div className="space-y-2.5">
          <Button
            type="button"
            size="sm"
            onClick={handleOpenAddGeneric}
            className="w-full h-8 text-xs gap-1.5 bg-primary text-primary-foreground font-medium cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>Añadir evento / receso</span>
          </Button>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>Eventos ({customEvents.length})</span>
            </span>

            {customEvents.length === 0 ? (
              <p className="text-[11px] text-muted-foreground/70 italic p-2 bg-card/40 rounded-lg border border-border text-center">
                Sin eventos adicionales programados.
              </p>
            ) : (
              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                {customEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2 rounded-lg border border-border bg-card flex items-center justify-between gap-2 text-xs transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{ev.title}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatShortSpan(ev.startDate)} – {formatShortSpan(ev.endDate)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteEvent(ev.id)}
                      className="size-6 text-muted-foreground hover:text-destructive cursor-pointer shrink-0"
                      title="Eliminar evento"
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ----------------------------------------------------------------------------------------- */}
      {/* PANEL PRINCIPAL DERECHO: Cuadrícula de 12 Meses del Año Escolar                           */}
      {/* ----------------------------------------------------------------------------------------- */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden bg-background">
        {/* Cabecera del Panel Principal con Filtro Activo */}
        <div className="p-3 sm:p-4 border-b border-border bg-card/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <CalendarCheck className="size-4 text-primary shrink-0" />
            <h3 className="text-sm font-semibold text-foreground">
              Calendario Anual {currentYear?.name}
            </h3>

            {selectedFilter === "all" ? (
              <Badge variant="outline" className="text-[10px] font-medium bg-muted/40">
                Mostrando todos los periodos
              </Badge>
            ) : selectedFilter === "recess" ? (
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300"
                >
                  Filtrado: Recesos y vacaciones
                </Badge>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("all")}
                  className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer flex items-center gap-0.5"
                  title="Quitar filtro"
                >
                  <X className="size-3" />
                </button>
              </div>
            ) : activeFilteredPeriod ? (
              <div className="flex items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="text-[10px] font-medium bg-primary/10 text-primary border-primary/20"
                >
                  Filtrado: {activeFilteredPeriod.name} ({activeFilteredPeriod.weightPercentage}%)
                </Badge>
                <button
                  type="button"
                  onClick={() => setSelectedFilter("all")}
                  className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer flex items-center gap-0.5"
                  title="Quitar filtro"
                >
                  <X className="size-3" />
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0 self-start sm:self-center">
            <span className="hidden lg:inline text-[11px]">
              Haz clic en cualquier día para programar recesos o eventos
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenAddGeneric}
              className="h-7 text-xs gap-1 cursor-pointer font-medium"
            >
              <Plus className="size-3" />
              <span>Nuevo evento</span>
            </Button>
          </div>
        </div>

        {/* Cuadrícula de 12 Meses (Rendimiento ultra ligero) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {monthsData.map((m) => (
              <MonthCard
                key={m.monthIndex}
                monthIndex={m.monthIndex}
                monthName={m.monthName}
                yearNumber={m.yearNumber}
                days={m.days}
                dayMetaMap={dayMetaMap}
                selectedFilter={selectedFilter}
                onDayClick={handleDayClick}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Sub-modal aislado para añadir evento sin lag al escribir */}
      <AddEventModal
        open={isAddEventOpen}
        onOpenChange={setIsAddEventOpen}
        onSave={handleCreateEvent}
        defaultStartDate={selectedDateForNewEvent}
        defaultEndDate={selectedDateForNewEvent}
      />
    </div>
  )
}
