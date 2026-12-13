"use client"

import React, { useState, useEffect } from "react"
import { useCalendarContext } from "@/context/context-calendar"
import {
  CalendarEventType,
  CalendarEventScope,
  CreateCalendarEventPayload,
  UpdateCalendarEventPayload,
} from "@/types/agenda"
import { useCreateCalendarEvent, useUpdateCalendarEvent } from "@/hooks/agenda/use-calendar-events"
import { utcToLocalDateStr, utcToLocalTimeStr, localDateTimeToUtcIso } from "@/lib/calendar-utils"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Switch } from "@workspace/ui/components/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Calendar, Video, MapPin, Palette, Check } from "lucide-react"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"

const COLOR_PRESETS = [
  { hex: "#3B82F6", label: "Azul" },
  { hex: "#8B5CF6", label: "Púrpura" },
  { hex: "#F59E0B", label: "Ámbar" },
  { hex: "#10B981", label: "Verde Esmeralda" },
  { hex: "#EF4444", label: "Rojo" },
  { hex: "#0D9488", label: "Turquesa" },
  { hex: "#EC4899", label: "Rosa" },
  { hex: "#6366F1", label: "Índigo" },
]

export const EventFormModal: React.FC = () => {
  const { isFormOpen, setIsFormOpen, editingEvent, formInitialDate } = useCalendarContext()
  const createMutation = useCreateCalendarEvent()
  const updateMutation = useUpdateCalendarEvent()

  const isEditing = !!editingEvent

  const [title, setTitle] = useState("")
  const [type, setType] = useState<CalendarEventType>(CalendarEventType.Class)
  const [scope, setScope] = useState<CalendarEventScope>(CalendarEventScope.WorkspaceWide)
  const [targetTeamId, setTargetTeamId] = useState("")
  const [isAllDay, setIsAllDay] = useState(false)
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("08:00")
  const [endDate, setEndDate] = useState("")
  const [endTime, setEndTime] = useState("09:30")
  const [location, setLocation] = useState("")
  const [meetingUrl, setMeetingUrl] = useState("")
  const [colorHex, setColorHex] = useState("#3B82F6")
  const [description, setDescription] = useState("")

  // Inicializar formulario según modo Crear o Editar
  useEffect(() => {
    if (editingEvent) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- carga el formulario al cambiar el evento en edición
      setTitle(editingEvent.title)
      const typeEnumMap: Record<string, CalendarEventType> = {
        General: CalendarEventType.General,
        Class: CalendarEventType.Class,
        Exam: CalendarEventType.Exam,
        Deadline: CalendarEventType.Deadline,
        Meeting: CalendarEventType.Meeting,
        Holiday: CalendarEventType.Holiday,
        Extracurricular: CalendarEventType.Extracurricular,
        Personal: CalendarEventType.Personal,
      }
      setType(typeEnumMap[editingEvent.type] || CalendarEventType.General)

      const scopeEnumMap: Record<string, CalendarEventScope> = {
        WorkspaceWide: CalendarEventScope.WorkspaceWide,
        Team: CalendarEventScope.Team,
        SpecificAttendees: CalendarEventScope.SpecificAttendees,
        Personal: CalendarEventScope.Personal,
        Class: CalendarEventScope.Class,
      }
      setScope(scopeEnumMap[editingEvent.scope] || CalendarEventScope.WorkspaceWide)
      setTargetTeamId(editingEvent.targetTeamId || "")
      setIsAllDay(editingEvent.isAllDay)
      setStartDate(utcToLocalDateStr(editingEvent.startAtUtc))
      setStartTime(utcToLocalTimeStr(editingEvent.startAtUtc))
      setEndDate(utcToLocalDateStr(editingEvent.endAtUtc))
      setEndTime(utcToLocalTimeStr(editingEvent.endAtUtc))
      setLocation(editingEvent.location || "")
      setMeetingUrl(editingEvent.meetingUrl || "")
      setColorHex(editingEvent.colorHex || "#3B82F6")
      setDescription(editingEvent.description || "")
    } else {
      const defaultDate = formInitialDate || new Date().toISOString().split("T")[0] || "2026-08-11"
      setTitle("")
      setType(CalendarEventType.Class)
      setScope(CalendarEventScope.WorkspaceWide)
      setTargetTeamId("")
      setIsAllDay(false)
      setStartDate(defaultDate)
      setStartTime("08:00")
      setEndDate(defaultDate)
      setEndTime("09:30")
      setLocation("")
      setMeetingUrl("")
      setColorHex("#3B82F6")
      setDescription("")
    }
  }, [editingEvent, formInitialDate, isFormOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !startDate) {
      sileo.error({
        title: "Campos requeridos",
        description: "Por favor ingresa un título y fecha de inicio.",
      })
      return
    }

    // Calcular UTC ISO Dates
    const finalStartDate = startDate
    const finalEndDate = endDate || startDate
    const finalStartTime = isAllDay ? "00:00" : startTime
    const finalEndTime = isAllDay ? "23:59" : endTime

    const startAtUtc = localDateTimeToUtcIso(finalStartDate, finalStartTime)
    const endAtUtc = localDateTimeToUtcIso(finalEndDate, finalEndTime)

    if (new Date(endAtUtc).getTime() < new Date(startAtUtc).getTime()) {
      sileo.error({
        title: "Horario inválido",
        description: "La fecha/hora de fin no puede ser anterior a la de inicio.",
      })
      return
    }

    const detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"

    try {
      if (isEditing && editingEvent) {
        const payload: UpdateCalendarEventPayload = {
          title: title.trim(),
          startAtUtc,
          endAtUtc,
          type,
          scope,
          description: description.trim() || null,
          location: location.trim() || null,
          meetingUrl: meetingUrl.trim() || null,
          colorHex,
          isAllDay,
          timezone: detectedTimezone,
          targetTeamId: scope === CalendarEventScope.Team ? targetTeamId.trim() || null : null,
        }
        await updateMutation.mutateAsync({ eventId: editingEvent.id, payload })
      } else {
        const payload: CreateCalendarEventPayload = {
          title: title.trim(),
          startAtUtc,
          endAtUtc,
          type,
          scope,
          description: description.trim() || null,
          location: location.trim() || null,
          meetingUrl: meetingUrl.trim() || null,
          colorHex,
          isAllDay,
          timezone: detectedTimezone,
          targetTeamId: scope === CalendarEventScope.Team ? targetTeamId.trim() || null : null,
        }
        await createMutation.mutateAsync(payload)
      }
      setIsFormOpen(false)
    } catch {
      // Error handled in mutation
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={isFormOpen} onOpenChange={(open) => !open && setIsFormOpen(false)}>
      <DialogContent className="sm:max-w-lg bg-background border border-border shadow-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-5 w-5 text-foreground" />
            {isEditing ? "Editar Evento" : "Nuevo Evento de Calendario"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? "Modifica los detalles, horarios o enlaces de este evento."
              : "Programa una clase, reunión, examen o fecha límite en tu agenda."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Título */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">Título del evento *</Label>
            <Input
              type="text"
              required
              placeholder="Ej. Clase de Física: Laboratorio de Circuitos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-muted/30 border-border"
            />
          </div>

          {/* Tipo y Alcance */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Tipo de evento</Label>
              <Select
                value={String(type)}
                onValueChange={(val) => setType(Number(val) as CalendarEventType)}
              >
                <SelectTrigger className="bg-muted/30 border-border">
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  <SelectItem value={String(CalendarEventType.Class)}>Clase</SelectItem>
                  <SelectItem value={String(CalendarEventType.Exam)}>Examen</SelectItem>
                  <SelectItem value={String(CalendarEventType.Deadline)}>Entrega / Deadline</SelectItem>
                  <SelectItem value={String(CalendarEventType.Meeting)}>Reunión</SelectItem>
                  <SelectItem value={String(CalendarEventType.Holiday)}>Feriado</SelectItem>
                  <SelectItem value={String(CalendarEventType.Extracurricular)}>Extracurricular</SelectItem>
                  <SelectItem value={String(CalendarEventType.General)}>General</SelectItem>
                  <SelectItem value={String(CalendarEventType.Personal)}>Personal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Alcance (Visibilidad)</Label>
              <Select
                value={String(scope)}
                onValueChange={(val) => setScope(Number(val) as CalendarEventScope)}
              >
                <SelectTrigger className="bg-muted/30 border-border">
                  <SelectValue placeholder="Seleccionar alcance" />
                </SelectTrigger>
                <SelectContent className="bg-background">
                  <SelectItem value={String(CalendarEventScope.WorkspaceWide)}>Todo el colegio</SelectItem>
                  <SelectItem value={String(CalendarEventScope.Class)}>Clase académica</SelectItem>
                  <SelectItem value={String(CalendarEventScope.Team)}>Equipo específico</SelectItem>
                  <SelectItem value={String(CalendarEventScope.SpecificAttendees)}>Invitados específicos</SelectItem>
                  <SelectItem value={String(CalendarEventScope.Personal)}>Solo yo (Personal)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Campo de Equipo si scope === Team */}
          {scope === CalendarEventScope.Team && (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Equipo objetivo</Label>
              <Input
                type="text"
                placeholder="Ej. Docentes de Ciencias, Directivos"
                value={targetTeamId}
                onChange={(e) => setTargetTeamId(e.target.value)}
                className="bg-muted/30 border-border"
              />
            </div>
          )}

          {/* Switch Todo el Día */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20">
            <div className="space-y-0.5">
              <Label className="text-xs font-medium text-foreground cursor-pointer">
                Evento de todo el día
              </Label>
              <p className="text-[11px] text-muted-foreground">
                No tiene horas específicas de inicio y fin.
              </p>
            </div>
            <Switch checked={isAllDay} onCheckedChange={setIsAllDay} />
          </div>

          {/* Fechas y Horas */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Fecha inicio *</Label>
              <Input
                type="date"
                required
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  if (!endDate || endDate < e.target.value) {
                    setEndDate(e.target.value)
                  }
                }}
                className="bg-muted/30 border-border px-2"
              />
            </div>

            {!isAllDay && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Hora inicio</Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-muted/30 border-border px-2"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground">Fecha fin</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-muted/30 border-border px-2"
              />
            </div>

            {!isAllDay && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">Hora fin</Label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="bg-muted/30 border-border px-2"
                />
              </div>
            )}
          </div>

          {/* Enlace de Reunión y Ubicación */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <Video className="size-3 text-sky-500" />
                Enlace de reunión
              </Label>
              <Input
                type="text"
                placeholder="meet.google.com/... o zoom.us/..."
                value={meetingUrl}
                onChange={(e) => setMeetingUrl(e.target.value)}
                className="bg-muted/30 border-border"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <MapPin className="size-3 text-amber-500" />
                Ubicación física
              </Label>
              <Input
                type="text"
                placeholder="Ej. Laboratorio B2, Aula 204"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-muted/30 border-border"
              />
            </div>
          </div>

          {/* Selector de Color */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground flex items-center gap-1">
              <Palette className="size-3 text-primary" />
              Color del evento
            </Label>
            <div className="flex items-center gap-2 flex-wrap pt-1">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setColorHex(preset.hex)}
                  style={{ backgroundColor: preset.hex }}
                  className={cn(
                    "size-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-2xs border border-black/10 cursor-pointer",
                    colorHex === preset.hex && "ring-2 ring-foreground ring-offset-2 scale-110"
                  )}
                  title={preset.label}
                >
                  {colorHex === preset.hex && <Check className="size-3.5 text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Descripción */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">Descripción / Notas</Label>
            <Textarea
              placeholder="Indicaciones, orden del día, material a llevar, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-xs bg-muted/30 border-border min-h-20 resize-none"
            />
          </div>

          <DialogFooter className="pt-3 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isPending || !title.trim()}
              className="!bg-[#19303E] !text-white"
            >
              {isPending ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear evento"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
