"use client"

import { eventColor } from "@/lib/agenda/event-categories"
import React from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { utcToLocalDateStr, utcToLocalTimeStr } from "@/lib/calendar-utils"
import { cn } from "@workspace/ui/lib/utils"

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

export const MonthView: React.FC = () => {
  const { currentDate, events, openDetail, openCreateEvent, isUnified } = useCalendarContext()

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // Desplazamiento de días (0 = Lunes, 6 = Domingo)
  let startDayOfWeek = firstDayOfMonth.getDay() - 1
  if (startDayOfWeek === -1) startDayOfWeek = 6

  const daysInMonth = lastDayOfMonth.getDate()

  // Días del mes anterior
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  const prevMonthDays = []
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i
    const d = new Date(year, month - 1, day)
    const monthStr = String(d.getMonth() + 1).padStart(2, "0")
    const dayStr = String(day).padStart(2, "0")
    prevMonthDays.push({
      dateStr: `${d.getFullYear()}-${monthStr}-${dayStr}`,
      dayNumber: day,
      isCurrentMonth: false,
    })
  }

  // Días del mes actual
  const currentMonthDays = []
  for (let i = 1; i <= daysInMonth; i++) {
    const monthStr = String(month + 1).padStart(2, "0")
    const dayStr = String(i).padStart(2, "0")
    const dateStr = `${year}-${monthStr}-${dayStr}`
    currentMonthDays.push({
      dateStr,
      dayNumber: i,
      isCurrentMonth: true,
    })
  }

  // Días del próximo mes
  const totalSlotsSoFar = prevMonthDays.length + currentMonthDays.length
  const totalGridSlots = totalSlotsSoFar > 35 ? 42 : 35
  const nextMonthDaysNeeded = totalGridSlots - totalSlotsSoFar
  const nextMonthDays = []
  for (let i = 1; i <= nextMonthDaysNeeded; i++) {
    const d = new Date(year, month + 1, i)
    const monthStr = String(d.getMonth() + 1).padStart(2, "0")
    const dayStr = String(i).padStart(2, "0")
    nextMonthDays.push({
      dateStr: `${d.getFullYear()}-${monthStr}-${dayStr}`,
      dayNumber: i,
      isCurrentMonth: false,
    })
  }

  const allCalendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays]

  const now = new Date()
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* Cabecera de Días de la Semana */}
      <div className="grid grid-cols-7 border-b border-border bg-muted/40 divide-x divide-border text-center font-medium text-xs text-muted-foreground py-2.5 shrink-0">
        {WEEKDAYS.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Cuadrícula de Días */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 md:grid-rows-6 divide-x divide-y divide-border overflow-y-auto">
        {allCalendarDays.map((dayObj) => {
          const dayEvents = events.filter((e) => {
            const startStr = utcToLocalDateStr(e.startAtUtc)
            const endStr = utcToLocalDateStr(e.endAtUtc)
            if (startStr === endStr || !endStr) {
              return startStr === dayObj.dateStr
            }
            return dayObj.dateStr >= startStr && dayObj.dateStr <= endStr
          })
          const isToday = dayObj.dateStr === todayStr

          return (
            <div
              key={dayObj.dateStr}
              onClick={(e) => {
                // Si hace clic en el área vacía del día, abre modal de nuevo evento
                if (e.target === e.currentTarget) {
                  openCreateEvent(dayObj.dateStr)
                }
              }}
              className={cn(
                "p-1.5 flex flex-col min-h-24 transition-colors cursor-pointer group relative hover:bg-muted/30",
                !dayObj.isCurrentMonth && "bg-muted/15 text-muted-foreground/60"
              )}
            >
              {/* Encabezado del Día */}
              <div className="flex items-center justify-between mb-1 pointer-events-none">
                <span
                  className={cn(
                    "text-xs font-semibold h-6 w-6 rounded-full flex items-center justify-center transition-all",
                    isToday
                      ? "bg-primary text-primary-foreground font-bold"
                      : dayObj.isCurrentMonth
                      ? "text-foreground group-hover:text-primary"
                      : "text-muted-foreground/50"
                  )}
                >
                  {dayObj.dayNumber}
                </span>

                {dayEvents.length > 0 && (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {dayEvents.length} {dayEvents.length === 1 ? "evento" : "eventos"}
                  </span>
                )}
              </div>

              {/* Lista de Tarjetas de Evento */}
              <div className="flex-1 space-y-1 overflow-hidden">
                {dayEvents.slice(0, 3).map((evt) => {
                  const startTime = evt.isAllDay ? "" : utcToLocalTimeStr(evt.startAtUtc)
                  const bgColor = eventColor(evt) || "var(--primary)"

                  return (
                    <div
                      key={evt.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        openDetail(evt)
                      }}
                      style={{
                        borderLeftColor: bgColor,
                        backgroundColor: `${bgColor}18`,
                      }}
                      className="px-1.5 py-0.5 rounded text-[11px] font-medium truncate border-l-[3px] border border-border/40 leading-tight transition-all hover:scale-[1.01] hover:shadow-xs cursor-pointer"
                    >
                      {startTime && <span className="font-bold mr-1 opacity-90">{startTime}</span>}
                      <span className="text-foreground">{evt.title}</span>

                      {/* Badge de Workspace si está en modo unificado */}
                      {isUnified && evt.workspaceName && (
                        <span className="block text-[9px] opacity-70 truncate font-normal">
                          {evt.workspaceName}
                        </span>
                      )}
                    </div>
                  )
                })}

                {dayEvents.length > 3 && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation()
                      openDetail(dayEvents[3]!)
                    }}
                    className="text-[10px] font-semibold text-muted-foreground block pl-1 hover:text-primary cursor-pointer"
                  >
                    +{dayEvents.length - 3} más
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
