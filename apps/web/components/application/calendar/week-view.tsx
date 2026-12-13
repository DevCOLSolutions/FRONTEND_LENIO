"use client"

import React from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { utcToLocalDateStr, utcToLocalTimeStr } from "@/lib/calendar-utils"
import { cn } from "@workspace/ui/lib/utils"

const HOURS = [
  "00:00", "01:00", "02:00", "03:00", "04:00", "05:00",
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00",
]

export const WeekView: React.FC = () => {
  const { currentDate, events, openDetail, openCreateEvent, isUnified } = useCalendarContext()

  // Obtener lunes de la semana actual
  const curr = new Date(currentDate)
  let dayOfWeek = curr.getDay() - 1
  if (dayOfWeek === -1) dayOfWeek = 6

  const monday = new Date(curr)
  monday.setDate(curr.getDate() - dayOfWeek)

  const weekDays = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const monthStr = String(d.getMonth() + 1).padStart(2, "0")
    const dayStr = String(d.getDate()).padStart(2, "0")
    const dateStr = `${d.getFullYear()}-${monthStr}-${dayStr}`
    const dayName = d.toLocaleDateString("es-ES", { weekday: "short" })
    const dayNum = d.getDate()
    weekDays.push({ dateStr, dayName, dayNum, fullDate: d })
  }

  const now = new Date()
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-background">
      {/* 1. Cabecera de Columnas por Día */}
      <div className="flex border-b border-border bg-muted/40 shrink-0">
        <div className="w-16 border-r border-border p-2 text-center text-xs font-semibold text-muted-foreground">
          Hora
        </div>
        <div className="flex-1 grid grid-cols-7 divide-x divide-border">
          {weekDays.map((w) => {
            const isToday = w.dateStr === todayStr

            return (
              <div
                key={w.dateStr}
                onClick={() => openCreateEvent(w.dateStr)}
                className="p-2 text-center cursor-pointer transition-colors hover:bg-muted/60"
              >
                <p className="text-[11px] font-medium text-muted-foreground capitalize">{w.dayName}</p>
                <p
                  className={cn(
                    "text-sm font-bold mx-auto h-7 w-7 rounded-full flex items-center justify-center mt-0.5",
                    isToday
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xs font-bold"
                      : "text-foreground"
                  )}
                >
                  {w.dayNum}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. Sección de Eventos de Todo el Día (All-Day) */}
      <div className="flex border-b border-border bg-muted/20 shrink-0 min-h-8">
        <div className="w-16 border-r border-border p-1.5 text-center text-[10px] font-semibold text-muted-foreground self-center">
          Todo el día
        </div>
        <div className="flex-1 grid grid-cols-7 divide-x divide-border p-1">
          {weekDays.map((w) => {
            const allDayEvents = events.filter((e) => {
              if (!e.isAllDay) return false
              const startStr = utcToLocalDateStr(e.startAtUtc)
              const endStr = utcToLocalDateStr(e.endAtUtc)
              if (startStr === endStr || !endStr) {
                return startStr === w.dateStr
              }
              return w.dateStr >= startStr && w.dateStr <= endStr
            })

            return (
              <div key={w.dateStr} className="space-y-1 px-1">
                {allDayEvents.map((evt) => {
                  const bgColor = evt.colorHex || "#10B981"
                  return (
                    <div
                      key={evt.id}
                      onClick={() => openDetail(evt)}
                      style={{
                        borderLeftColor: bgColor,
                        backgroundColor: `${bgColor}25`,
                      }}
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border-l-[3px] border border-border/40 cursor-pointer text-foreground hover:shadow-xs"
                    >
                      {evt.title}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Cuadrícula Horaria (00:00 a 23:00) */}
      <div className="flex-1 overflow-y-auto flex">
        {/* Etiquetas de Horas */}
        <div className="w-16 border-r border-border bg-muted/10 text-center divide-y divide-border/50 shrink-0">
          {HOURS.map((h) => (
            <div key={h} className="h-16 text-[11px] text-muted-foreground font-medium pt-1">
              {h}
            </div>
          ))}
        </div>

        {/* 7 Columnas de Horarios */}
        <div className="flex-1 grid grid-cols-7 divide-x divide-border relative">
          {weekDays.map((w) => {
            const timedEvents = events.filter(
              (e) => !e.isAllDay && utcToLocalDateStr(e.startAtUtc) === w.dateStr
            )

            return (
              <div
                key={w.dateStr}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    openCreateEvent(w.dateStr)
                  }
                }}
                className="relative flex-1 divide-y divide-border/40 hover:bg-muted/15 cursor-pointer min-h-full"
              >
                {HOURS.map((h) => (
                  <div key={h} className="h-16" />
                ))}

                {/* Tarjetas de Eventos Horarios */}
                <div className="absolute inset-0 p-1 space-y-1 pointer-events-none">
                  {timedEvents.map((evt) => {
                    const startTime = utcToLocalTimeStr(evt.startAtUtc)
                    const endTime = utcToLocalTimeStr(evt.endAtUtc)
                    const bgColor = evt.colorHex || "#3B82F6"

                    return (
                      <div
                        key={evt.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          openDetail(evt)
                        }}
                        style={{
                          borderLeftColor: bgColor,
                          backgroundColor: `${bgColor}20`,
                        }}
                        className="p-1.5 rounded-lg text-xs font-medium border-l-[3px] border border-border/60 shadow-2xs pointer-events-auto leading-tight transition-transform hover:scale-[1.01] cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-[10px] opacity-80 mb-0.5">
                          <span className="font-bold">{startTime} - {endTime}</span>
                        </div>
                        <p className="font-semibold text-xs truncate text-foreground">{evt.title}</p>
                        {evt.location && (
                          <p className="text-[10px] text-muted-foreground truncate">{evt.location}</p>
                        )}
                        {isUnified && evt.workspaceName && (
                          <p className="text-[9px] opacity-70 truncate font-normal">
                            {evt.workspaceName}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
