"use client"

import React, { useMemo } from "react"
import { useCalendarContext } from "@/context/context-calendar"
import { countEventsByDay, heatLevel } from "@/lib/agenda/event-categories"
import { cn } from "@workspace/ui/lib/utils"

const WEEKDAY_INITIALS = ["L", "M", "X", "J", "V", "S", "D"]

/** Fondo de cada día según la carga: de vacío (0) al día más lleno del año (4). */
const HEAT_CLASS = [
  "bg-muted/40 text-muted-foreground hover:bg-muted",
  "bg-primary/15 text-foreground hover:bg-primary/25",
  "bg-primary/35 text-foreground hover:bg-primary/45",
  "bg-primary/60 text-primary-foreground hover:bg-primary/70",
  "bg-primary text-primary-foreground hover:bg-primary/90",
] as const

function dayKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

/** Los 12 meses del año con un mapa de calor: cuantos más eventos tiene un día, más intenso su color. */
export const YearView: React.FC = () => {
  const { currentDate, events, setCurrentDate, setViewMode } = useCalendarContext()
  const year = currentDate.getFullYear()

  const counts = useMemo(() => countEventsByDay(events), [events])
  const max = useMemo(() => Math.max(0, ...counts.values()), [counts])

  const now = new Date()
  const todayKey = dayKey(now.getFullYear(), now.getMonth(), now.getDate())

  const openDay = (month: number, day: number) => {
    setCurrentDate(new Date(year, month, day))
    setViewMode("day")
  }
  const openMonth = (month: number) => {
    setCurrentDate(new Date(year, month, 1))
    setViewMode("month")
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <div className="mb-4 flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <span>Menos</span>
        {HEAT_CLASS.map((cls, level) => (
          <span key={level} className={cn("size-4 rounded-sm", cls.split(" ")[0])} aria-hidden="true" />
        ))}
        <span>Más eventos</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, month) => {
          const first = new Date(year, month, 1)
          const offset = (first.getDay() + 6) % 7
          const daysInMonth = new Date(year, month + 1, 0).getDate()
          const monthName = first.toLocaleDateString("es-ES", { month: "long" })

          return (
            <section key={month} className="rounded-lg border border-border bg-card p-3 shadow-sm">
              <button
                type="button"
                onClick={() => openMonth(month)}
                className="mb-2 cursor-pointer text-sm font-semibold capitalize text-foreground hover:underline"
              >
                {monthName}
              </button>
              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAY_INITIALS.map((w) => (
                  <span key={w} className="text-xs text-muted-foreground">{w}</span>
                ))}
                {Array.from({ length: offset }, (_, i) => (
                  <span key={`pad-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1
                  const key = dayKey(year, month, day)
                  const count = counts.get(key) ?? 0
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => openDay(month, day)}
                      title={count === 0 ? "Sin eventos" : count === 1 ? "1 evento" : `${count} eventos`}
                      className={cn(
                        "flex aspect-square cursor-pointer items-center justify-center rounded-sm text-xs transition-colors",
                        HEAT_CLASS[heatLevel(count, max)],
                        key === todayKey && "ring-2 ring-foreground ring-offset-1 ring-offset-card"
                      )}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
