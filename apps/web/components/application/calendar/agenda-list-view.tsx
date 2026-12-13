"use client"

import React, { useMemo } from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { CalendarEventItem } from "@/types/agenda"
import { utcToLocalDateStr, utcToLocalTimeStr, getEventTypeLabel } from "@/lib/calendar-utils"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  CalendarDays,
  Clock,
  MapPin,
  Link2,
  Video,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Plus,
} from "lucide-react"

export const AgendaListView: React.FC = () => {
  const { events, openDetail, openCreateEvent, isUnified } = useCalendarContext()

  // Agrupar eventos ordenados cronológicamente por fecha
  const groupedEvents = useMemo(() => {
    const sorted = [...events].sort(
      (a, b) => new Date(a.startAtUtc).getTime() - new Date(b.startAtUtc).getTime()
    )

    const groups: Record<string, CalendarEventItem[]> = {}
    for (const evt of sorted) {
      const dateKey = utcToLocalDateStr(evt.startAtUtc)
      if (!groups[dateKey]) {
        groups[dateKey] = []
      }
      groups[dateKey].push(evt)
    }

    return groups
  }, [events])

  const dateKeys = Object.keys(groupedEvents)

  const renderAttendanceBadge = (status: string | null) => {
    switch (status) {
      case "Accepted":
        return (
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 gap-1 text-[10px]">
            <CheckCircle2 className="size-3 text-emerald-600" />
            Asistiré
          </Badge>
        )
      case "Declined":
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 gap-1 text-[10px]">
            <XCircle className="size-3 text-red-500" />
            No asistiré
          </Badge>
        )
      case "Tentative":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 gap-1 text-[10px]">
            <HelpCircle className="size-3 text-amber-500" />
            Tal vez
          </Badge>
        )
      default:
        return null
    }
  }

  if (dateKeys.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 text-center space-y-3 bg-background">
        <div className="size-14 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground border">
          <CalendarDays className="size-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-foreground">No hay eventos programados</h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            No se encontraron eventos para el período y filtros seleccionados.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => openCreateEvent()}
          className="text-xs !bg-[#19303E] !text-white rounded-xl gap-1.5 mt-2"
        >
          <Plus className="size-3.5" />
          Crear primer evento
        </Button>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-background max-w-4xl mx-auto w-full">
      {dateKeys.map((dateKey) => {
        const dayEvents = groupedEvents[dateKey] || []
        const [y, m, d] = dateKey.split("-").map(Number)
        const dateObj = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1)
        const formattedGroupDate = dateObj.toLocaleDateString("es-ES", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })

        return (
          <div key={dateKey} className="space-y-3">
            {/* Cabecera del Día */}
            <div className="flex items-center gap-3 pb-2 border-b border-border">
              <span className="text-sm font-bold text-foreground capitalize">
                {formattedGroupDate}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                ({dayEvents.length} {dayEvents.length === 1 ? "evento" : "eventos"})
              </span>
            </div>

            {/* Lista de Eventos del Día */}
            <div className="space-y-2.5">
              {dayEvents.map((evt) => {
                const startTime = evt.isAllDay ? "Todo el día" : utcToLocalTimeStr(evt.startAtUtc)
                const endTime = evt.isAllDay ? "" : ` - ${utcToLocalTimeStr(evt.endAtUtc)}`
                const bgColor = evt.colorHex || "#3B82F6"

                return (
                  <div
                    key={evt.id}
                    onClick={() => openDetail(evt)}
                    style={{ borderLeftColor: bgColor }}
                    className="p-4 rounded-xl border border-border bg-card border-l-4 shadow-2xs hover:shadow-xs transition-all cursor-pointer space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-[10px] font-semibold">
                            {getEventTypeLabel(evt.type)}
                          </Badge>
                          {isUnified && evt.workspaceName && (
                            <Badge variant="secondary" className="text-[10px]">
                              {evt.workspaceName}
                            </Badge>
                          )}
                          {renderAttendanceBadge(evt.myAttendanceStatus)}
                        </div>

                        <h4 className="text-sm font-bold text-foreground leading-snug">
                          {evt.title}
                        </h4>
                      </div>

                      {evt.meetingUrl && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs gap-1.5 bg-background hover:bg-muted shrink-0"
                          onClick={(e) => {
                            e.stopPropagation()
                            window.open(evt.meetingUrl!, "_blank")
                          }}
                        >
                          <Video className="size-3.5 text-blue-600" />
                          <span>Unirse</span>
                        </Button>
                      )}
                    </div>

                    {evt.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {evt.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 border-t border-border/50">
                      <div className="flex items-center gap-1.5 font-medium text-foreground">
                        <Clock className="size-3.5 text-muted-foreground" />
                        <span>{startTime}{endTime}</span>
                      </div>

                      {evt.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="size-3.5" />
                          <span className="truncate max-w-xs">{evt.location}</span>
                        </div>
                      )}

                      {evt.meetingUrl && (
                        <div className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                          <Link2 className="size-3.5" />
                          <span className="truncate max-w-xs">{evt.meetingUrl}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
