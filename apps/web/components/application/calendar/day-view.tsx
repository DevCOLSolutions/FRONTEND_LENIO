"use client"

import { eventColor } from "@/lib/agenda/event-categories"
import React from "react"
import { DAY_HOUR_HEIGHT, useScrollToNow } from "./use-now"
import { useCalendarContext } from "@/context/context-calendar"
import { layoutDayEvents, utcToLocalDateStr, utcToLocalTimeStr } from "@/lib/calendar-utils"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  MapPin,
  Link2,
  Video,
  Plus,
  CalendarDays,
} from "lucide-react"

const HOURS = [
  "00:00", "01:00", "02:00", "03:00", "04:00", "05:00",
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00",
]

export const DayView: React.FC = () => {
  const scrollRef = useScrollToNow(DAY_HOUR_HEIGHT)
  const { currentDate, events, openDetail, openCreateEvent, isUnified } = useCalendarContext()

  const year = currentDate.getFullYear()
  const month = String(currentDate.getMonth() + 1).padStart(2, "0")
  const day = String(currentDate.getDate()).padStart(2, "0")
  const dateStr = `${year}-${month}-${day}`

  const dayEvents = events.filter((e) => {
    const startStr = utcToLocalDateStr(e.startAtUtc)
    const endStr = utcToLocalDateStr(e.endAtUtc)
    if (startStr === endStr || !endStr) {
      return startStr === dateStr
    }
    return dateStr >= startStr && dateStr <= endStr
  })

  const allDayEvents = dayEvents.filter((e) => e.isAllDay)
  const timedEvents = dayEvents.filter((e) => !e.isAllDay)

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* 1. Sección Todo el Día (si existen) */}
      {allDayEvents.length > 0 && (
        <div className="p-3 border-b border-border bg-muted/20 flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-muted-foreground shrink-0">
            Todo el día:
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {allDayEvents.map((evt) => {
              const bgColor = eventColor(evt) || "var(--primary)"
              return (
                <div
                  key={evt.id}
                  onClick={() => openDetail(evt)}
                  style={{
                    borderLeftColor: bgColor,
                    backgroundColor: `${bgColor}20`,
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border-l-[3px] border border-border/50 cursor-pointer hover:shadow-xs"
                >
                  {evt.title}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 2. Horario del Día */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto flex relative">
        {/* Columna de Horas */}
        <div className="w-20 border-r border-border bg-muted/15 text-center divide-y divide-border/50 shrink-0">
          {HOURS.map((h) => (
            <div key={h} style={{ height: DAY_HOUR_HEIGHT }} className="text-xs text-muted-foreground font-medium pt-2">
              {h}
            </div>
          ))}
        </div>

        {/* Columna Principal de Contenido del Día */}
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              openCreateEvent(dateStr)
            }
          }}
          className="flex-1 divide-y divide-border/40 relative min-h-full cursor-pointer hover:bg-muted/5"
        >
          {HOURS.map((h) => (
            <div key={h} style={{ height: DAY_HOUR_HEIGHT }} />
          ))}

          {/* Tarjetas de Eventos del Día */}
          <div className="absolute inset-0 pointer-events-none">
            {timedEvents.length === 0 && allDayEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center space-y-3 pointer-events-auto">
                <div className="size-12 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground border">
                  <CalendarDays className="size-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-foreground">No hay eventos para este día</h4>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Haz clic en cualquier hora para programar una nueva clase, reunión o examen.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => openCreateEvent(dateStr)}
                  className="text-xs gap-1.5"
                >
                  <Plus className="size-3.5" />
                  Crear evento
                </Button>
              </div>
            ) : (
              layoutDayEvents(timedEvents).map(({ event: evt, startMin, endMin, column, columns }) => {
                const startTime = utcToLocalTimeStr(evt.startAtUtc)
                const endTime = utcToLocalTimeStr(evt.endAtUtc)
                const bgColor = eventColor(evt) || "var(--primary)"

                return (
                  <div
                    key={evt.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      openDetail(evt)
                    }}
                    style={{
                      top: (startMin / 60) * DAY_HOUR_HEIGHT + 2,
                      minHeight: ((endMin - startMin) / 60) * DAY_HOUR_HEIGHT - 4,
                      left: `calc(${(column / columns) * 100}% + 8px)`,
                      width: `calc(${100 / columns}% - 16px)`,
                      borderLeftColor: bgColor,
                      backgroundColor: `${bgColor}18`,
                    }}
                    className="absolute p-3.5 rounded-xl border-l-4 border border-border shadow-xs pointer-events-auto transition-all hover:scale-[1.005] hover:shadow-sm cursor-pointer space-y-2 max-w-3xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-foreground">
                            {startTime} - {endTime}
                          </span>
                          {isUnified && evt.workspaceName && (
                            <Badge variant="outline" className="text-[10px] bg-background">
                              {evt.workspaceName}
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-foreground mt-0.5">{evt.title}</h3>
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

                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                      {evt.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          <span>{evt.location}</span>
                        </div>
                      )}
                      {evt.meetingUrl && (
                        <div className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
                          <Link2 className="size-3.5" />
                          <span className="truncate max-w-xs">{evt.meetingUrl}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
