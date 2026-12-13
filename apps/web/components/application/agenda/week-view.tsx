"use client"

import React from "react"
import { CalendarEvent, EventType } from "./types"
import { cn } from "@workspace/ui/lib/utils"

interface WeekViewProps {
  currentDate: Date
  events: CalendarEvent[]
  selectedDate: string | null
  onSelectDate: (dateStr: string) => void
}

const HOURS = [
  "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00",
]

const getEventTypeBadgeClass = (type: EventType) => {
  switch (type) {
    case "clase":
      return "bg-blue-50 text-blue-800 border-blue-200"
    case "reunion":
      return "bg-purple-50 text-purple-800 border-purple-200"
    case "examen":
      return "bg-amber-50 text-amber-900 border-amber-200"
    case "entrega":
      return "bg-emerald-50 text-emerald-800 border-emerald-200"
    default:
      return "bg-slate-100 text-slate-800 border-slate-200"
  }
}

export const WeekView: React.FC<WeekViewProps> = ({
  currentDate,
  events,
  selectedDate,
  onSelectDate,
}) => {
  // Get Monday of current week
  const curr = new Date(currentDate)
  let dayOfWeek = curr.getDay() - 1
  if (dayOfWeek === -1) dayOfWeek = 6

  const monday = new Date(curr)
  monday.setDate(curr.getDate() - dayOfWeek)

  const weekDays = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const dateStr = d.toISOString().split("T")[0]
    const dayName = d.toLocaleDateString("es-ES", { weekday: "short" })
    const dayNum = d.getDate()
    weekDays.push({ dateStr, dayName, dayNum, fullDate: d })
  }

  const todayStr = new Date().toISOString().split("T")[0]

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Weekday Header Columns */}
      <div className="flex border-b border-border bg-slate-50/80 shrink-0">
        <div className="w-16 border-r border-slate-200 p-2 text-center text-xs font-semibold text-slate-400">
          Hora
        </div>
        <div className="flex-1 grid grid-cols-7 divide-x divide-slate-200">
          {weekDays.map((w) => {
            const isToday = w.dateStr === todayStr
            const isSelected = w.dateStr === selectedDate
            return (
              <div
                key={w.dateStr}
                onClick={() => onSelectDate(w.dateStr ?? "")}
                className={cn(
                  "p-2 text-center cursor-pointer transition-colors hover:bg-slate-100/60",
                  isSelected && "bg-slate-100"
                )}
              >
                <p className="text-[11px] font-medium text-slate-400 capitalize">{w.dayName}</p>
                <p
                  className={cn(
                    "text-sm font-bold mx-auto h-7 w-7 rounded-full flex items-center justify-center mt-0.5",
                    isToday ? "bg-slate-900 text-white shadow-2xs" : "text-slate-800"
                  )}
                >
                  {w.dayNum}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Week Grid Slots */}
      <div className="flex-1 overflow-y-auto flex">
        {/* Hour Labels */}
        <div className="w-16 border-r border-slate-200 bg-slate-50/40 text-center divide-y divide-slate-100 shrink-0">
          {HOURS.map((h) => (
            <div key={h} className="h-16 text-[11px] text-slate-400 font-medium pt-1">
              {h}
            </div>
          ))}
        </div>

        {/* 7 Columns */}
        <div className="flex-1 grid grid-cols-7 divide-x divide-slate-200">
          {weekDays.map((w) => {
            const dayEvents = events.filter((e) => e.date === w.dateStr)

            return (
              <div
                key={w.dateStr}
                onClick={() => onSelectDate(w.dateStr ?? "")}
                className="relative flex-1 divide-y divide-slate-100 hover:bg-slate-50/30 cursor-pointer min-h-full"
              >
                {HOURS.map((h) => (
                  <div key={h} className="h-16" />
                ))}

                {/* Event Cards Overlay */}
                <div className="absolute inset-0 p-1 space-y-1.5 pointer-events-none">
                  {dayEvents.map((evt) => (
                    <div
                      key={evt.id}
                      className={cn(
                        "p-2 rounded-lg text-xs font-medium border shadow-2xs pointer-events-auto leading-tight transition-transform hover:scale-[1.02]",
                        getEventTypeBadgeClass(evt.type)
                      )}
                    >
                      <div className="flex items-center justify-between text-[10px] opacity-80 mb-0.5">
                        <span>{evt.startTime} - {evt.endTime}</span>
                      </div>
                      <p className="font-semibold text-xs truncate">{evt.title}</p>
                      {evt.courseName && (
                        <p className="text-[10px] opacity-75 truncate">{evt.courseName}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
