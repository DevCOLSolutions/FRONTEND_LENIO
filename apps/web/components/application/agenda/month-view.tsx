"use client"

import React from "react"
import { CalendarEvent, EventType } from "./types"
import { cn } from "@workspace/ui/lib/utils"

interface MonthViewProps {
  currentDate: Date
  events: CalendarEvent[]
  selectedDate: string | null
  onSelectDate: (dateStr: string) => void
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

const getEventTypeBadgeClass = (type: EventType) => {
  switch (type) {
    case "clase":
      return "bg-blue-50 text-blue-700 border-blue-200/80 hover:bg-blue-100"
    case "reunion":
      return "bg-purple-50 text-purple-700 border-purple-200/80 hover:bg-purple-100"
    case "examen":
      return "bg-amber-50 text-amber-800 border-amber-200/80 hover:bg-amber-100"
    case "entrega":
      return "bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100"
    default:
      return "bg-slate-100 text-slate-700 border-slate-200/80 hover:bg-slate-200"
  }
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  events,
  selectedDate,
  onSelectDate,
}) => {
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)

  // Calculate day offset (0 = Monday, 6 = Sunday)
  let startDayOfWeek = firstDayOfMonth.getDay() - 1
  if (startDayOfWeek === -1) startDayOfWeek = 6

  const daysInMonth = lastDayOfMonth.getDate()

  // Previous month padding days
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  const prevMonthDays = []
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i
    const d = new Date(year, month - 1, day)
    prevMonthDays.push({
      dateStr: d.toISOString().split("T")[0],
      dayNumber: day,
      isCurrentMonth: false,
    })
  }

  // Current month days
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

  // Next month padding days to complete grid (multiples of 7)
  const totalSlotsSoFar = prevMonthDays.length + currentMonthDays.length
  const totalGridSlots = totalSlotsSoFar > 35 ? 42 : 35
  const nextMonthDaysNeeded = totalGridSlots - totalSlotsSoFar
  const nextMonthDays = []
  for (let i = 1; i <= nextMonthDaysNeeded; i++) {
    const d = new Date(year, month + 1, i)
    nextMonthDays.push({
      dateStr: d.toISOString().split("T")[0],
      dayNumber: i,
      isCurrentMonth: false,
    })
  }

  const allCalendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays]

  const todayStr = new Date().toISOString().split("T")[0]

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-border bg-slate-50/80 divide-x divide-slate-200 text-center font-medium text-xs text-slate-500 py-2.5 shrink-0">
        {WEEKDAYS.map((wd) => (
          <div key={wd}>{wd}</div>
        ))}
      </div>

      {/* Grid of Days */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 md:grid-rows-6 divide-x divide-y divide-slate-200 overflow-y-auto">
        {allCalendarDays.map((dayObj) => {
          const dayEvents = events.filter((e) => e.date === dayObj.dateStr)
          const isToday = dayObj.dateStr === todayStr
          const isSelected = dayObj.dateStr === selectedDate

          return (
            <div
              key={dayObj.dateStr}
              onClick={() => onSelectDate(dayObj.dateStr ?? "")}
              className={cn(
                "p-1.5 flex flex-col min-h-24 transition-colors cursor-pointer group relative hover:bg-slate-50/80",
                !dayObj.isCurrentMonth && "bg-slate-50/40 text-slate-400",
                isSelected && "bg-slate-100/80 ring-2 ring-slate-900 ring-inset"
              )}
            >
              {/* Day Header */}
              <div className="flex items-center justify-between mb-1">
                <span
                  className={cn(
                    "text-xs font-semibold h-6 w-6 rounded-full flex items-center justify-center transition-all",
                    isToday
                      ? "bg-slate-900 text-white shadow-2xs font-bold"
                      : dayObj.isCurrentMonth
                      ? "text-slate-800 group-hover:text-slate-900"
                      : "text-slate-400"
                  )}
                >
                  {dayObj.dayNumber}
                </span>

                {dayEvents.length > 0 && (
                  <span className="text-[10px] font-medium text-slate-400">
                    {dayEvents.length} {dayEvents.length === 1 ? "evento" : "eventos"}
                  </span>
                )}
              </div>

              {/* Event Cards */}
              <div className="flex-1 space-y-1 overflow-hidden">
                {dayEvents.slice(0, 3).map((evt) => (
                  <div
                    key={evt.id}
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[11px] font-medium truncate border leading-tight transition-all",
                      getEventTypeBadgeClass(evt.type)
                    )}
                  >
                    <span className="font-semibold mr-1">{evt.startTime}</span>
                    {evt.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <span className="text-[10px] font-semibold text-slate-500 block pl-1">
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
