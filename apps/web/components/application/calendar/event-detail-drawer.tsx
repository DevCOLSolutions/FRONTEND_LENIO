"use client"

import React, { useState } from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { EventAttendanceStatus } from "@/types/agenda"
import { useRespondEventRsvp } from "@/hooks/agenda/use-calendar-events"
import { formatEventTimeRange, getEventTypeLabel } from "@/lib/calendar-utils"
import { eventColor, isPastEventLocked, isReadOnlyEvent } from "@/lib/agenda/event-categories"
import { formatDate } from "@/lib/dateFormat"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@workspace/ui/components/sheet"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import {
  Clock,
  MapPin,
  Video,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Users,
  Building2,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

export const EventDetailDrawer: React.FC = () => {
  const {
    isDetailOpen,
    setIsDetailOpen,
    selectedEvent,
    openEditEvent,
    openDelete,
    isUnified,
  } = useCalendarContext()

  const rsvpMutation = useRespondEventRsvp()
  // Se fija al abrir el panel: no se lee el reloj al pintar.
  const [openedAtMs] = useState(() => Date.now())

  if (!selectedEvent) return null

  const isOrganizer = selectedEvent.isCreator
  // Lo académico (clases del horario) se ve, pero no se edita ni se borra.
  const canManage = isOrganizer && !isReadOnlyEvent(selectedEvent)
  // Un evento terminado hace más de 24 h es historial: no se edita ni se elimina.
  const isLocked = isPastEventLocked(selectedEvent, openedAtMs)
  const currentStatus = selectedEvent.myAttendanceStatus

  const handleRsvp = (status: EventAttendanceStatus) => {
    rsvpMutation.mutate({ eventId: selectedEvent.id, status })
  }

  // Desglose de Asistentes
  const acceptedCount = selectedEvent.attendees.filter((a) => a.status === "Accepted").length
  const declinedCount = selectedEvent.attendees.filter((a) => a.status === "Declined").length
  const pendingCount = selectedEvent.attendees.filter((a) => a.status === "Pending").length

  return (
    <Sheet open={isDetailOpen} onOpenChange={(open) => !open && setIsDetailOpen(false)}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col h-full bg-background">
        {/* 1. Header */}
        <SheetHeader className="p-6 border-b border-border bg-muted/30 pr-12 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              style={{
                borderColor: eventColor(selectedEvent),
                color: eventColor(selectedEvent),
              }}
              className="text-[11px] font-bold px-2.5 py-0.5"
            >
              {selectedEvent.categoryName || getEventTypeLabel(selectedEvent.type)}
            </Badge>

            {isUnified && selectedEvent.workspaceName && (
              <Badge variant="secondary" className="text-[10px] gap-1">
                <Building2 className="size-3" />
                {selectedEvent.workspaceName}
              </Badge>
            )}

            {isOrganizer && (
              <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                Organizador
              </Badge>
            )}
          </div>

          <SheetTitle className="text-lg font-bold text-foreground leading-snug">
            {selectedEvent.title}
          </SheetTitle>

          <SheetDescription className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0" />
            <span>
              {formatDate(selectedEvent.startAtUtc)} • {formatEventTimeRange(selectedEvent)}
            </span>
          </SheetDescription>
        </SheetHeader>

        {/* 2. Contenido Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Botón Acción Principal: Enlace de Reunión */}
          {selectedEvent.meetingUrl && (
            <div className="p-4 rounded-2xl border border-sky-200 dark:border-sky-900/60 bg-sky-50/60 dark:bg-sky-950/20 space-y-3">
              <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-semibold text-xs">
                <Video className="size-4 text-sky-600" />
                <span>Reunión Virtual</span>
              </div>
              <Button
                className="w-full bg-sky-600 hover:bg-sky-700 text-white rounded-xl gap-2 font-medium text-xs h-9 shadow-xs"
                onClick={() => window.open(selectedEvent.meetingUrl!, "_blank")}
              >
                <Video className="size-4" />
                Unirse a la reunión
              </Button>
              <p className="text-[11px] text-sky-700/80 dark:text-sky-400 truncate">
                {selectedEvent.meetingUrl}
              </p>
            </div>
          )}

          {/* Ubicación Física */}
          {selectedEvent.location && (
            <div className="flex items-start gap-3 text-xs text-foreground">
              <div className="size-8 rounded-xl bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0 border">
                <MapPin className="size-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="font-semibold text-foreground">Ubicación</p>
                <p className="text-muted-foreground">{selectedEvent.location}</p>
              </div>
            </div>
          )}

          {/* Descripción */}
          {selectedEvent.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Descripción
              </h4>
              <div className="p-3.5 rounded-xl border border-border bg-muted/20 text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                {selectedEvent.description}
              </div>
            </div>
          )}

          {/* 3. Confirmación de Asistencia (RSVP) */}
          <div className="space-y-3 p-4 rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-foreground">Tu Asistencia</h4>
              {currentStatus && (
                <span className="text-xs text-muted-foreground font-medium">
                  Estado: <strong className="text-foreground capitalize">{currentStatus}</strong>
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={currentStatus === "Accepted" ? "default" : "outline"}
                size="sm"
                className={cn(
                  "h-8 text-xs rounded-xl gap-1.5",
                  currentStatus === "Accepted"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    : "hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/40"
                )}
                onClick={() => handleRsvp(EventAttendanceStatus.Accepted)}
              >
                <CheckCircle2 className="size-3.5" />
                Asistiré
              </Button>

              <Button
                variant={currentStatus === "Tentative" ? "default" : "outline"}
                size="sm"
                className={cn(
                  "h-8 text-xs rounded-xl gap-1.5",
                  currentStatus === "Tentative"
                    ? "bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                    : "hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950/40"
                )}
                onClick={() => handleRsvp(EventAttendanceStatus.Tentative)}
              >
                <HelpCircle className="size-3.5" />
                Tal vez
              </Button>

              <Button
                variant={currentStatus === "Declined" ? "default" : "outline"}
                size="sm"
                className={cn(
                  "h-8 text-xs rounded-xl gap-1.5",
                  currentStatus === "Declined"
                    ? "bg-red-600 hover:bg-red-700 text-white font-semibold"
                    : "hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                )}
                onClick={() => handleRsvp(EventAttendanceStatus.Declined)}
              >
                <XCircle className="size-3.5" />
                No iré
              </Button>
            </div>
          </div>

          {/* 4. Lista y Resumen de Asistentes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Users className="size-4 text-muted-foreground" />
                <span>Asistentes ({selectedEvent.attendeesCount || selectedEvent.attendees.length})</span>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium">
                <span className="text-emerald-600 font-bold">{acceptedCount} sí</span>
                <span>•</span>
                <span className="text-amber-600 font-bold">{pendingCount} pend.</span>
                <span>•</span>
                <span className="text-red-600 font-bold">{declinedCount} no</span>
              </div>
            </div>

            {selectedEvent.attendees.length > 0 && (
              <div className="space-y-2 border border-border rounded-xl p-3 bg-muted/20">
                {selectedEvent.attendees.map((attendee) => (
                  <div
                    key={attendee.userId}
                    className="flex items-center justify-between text-xs py-1"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px]">
                          {attendee.userName ? attendee.userName.charAt(0) : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-foreground truncate max-w-[180px]">
                        {attendee.userName || attendee.userId}
                      </span>
                    </div>

                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[9px] px-1.5 py-0",
                        attendee.status === "Accepted" && "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300",
                        attendee.status === "Declined" && "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300",
                        attendee.status === "Tentative" && "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300"
                      )}
                    >
                      {attendee.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 5. Footer con Acciones de Organizador */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDetailOpen(false)}
            className="text-xs"
          >
            Cerrar
          </Button>

          {canManage && isLocked && (
            <p className="text-xs text-muted-foreground">Este evento ya terminó hace más de 24 horas y queda como historial.</p>
          )}

          {canManage && !isLocked && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => openEditEvent(selectedEvent)}
                className="h-8 text-xs gap-1.5"
              >
                <Edit2 className="size-3.5" />
                Editar
              </Button>

              <Button
                variant="destructive"
                size="sm"
                onClick={() => openDelete(selectedEvent.id)}
                className="h-8 text-xs gap-1.5"
              >
                <Trash2 className="size-3.5" />
                Eliminar
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
