"use client"

import React, { Suspense } from "react"
import { CalendarView } from "@/components/application/calendar/calendar-view"

export default function CalendarPage() {
  return (
    <div className="h-full w-full overflow-hidden">
      <Suspense
        fallback={
          <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
            Cargando calendario...
          </div>
        }
      >
        <CalendarView />
      </Suspense>
    </div>
  )
}
