"use client"

import React from "react"
import { CalendarEvent, EventType } from "./types"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@workspace/ui/components/sheet"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  CalendarDays,
  Plus,
  Trash2,
  Clock,
  MapPin,
  BookOpen,
  Users,
  FileCheck,
  AlertCircle,
  Link2,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface DayDrawerProps {
  isOpen: boolean
  onClose: () => void
  dateStr: string | null
  events: CalendarEvent[]
  onRemoveEvent: (id: string) => void
  onOpenAddEvent: (dateStr: string) => void
}

const getEventTypeBadge = (type: EventType) => {
  switch (type) {
    case "clase":
      return { label: "Clase", icon: BookOpen, className: "bg-blue-100 text-blue-800 border-blue-200" }
    case "reunion":
      return { label: "Reunión", icon: Users, className: "bg-purple-100 text-purple-800 border-purple-200" }
    case "examen":
      return { label: "Examen", icon: AlertCircle, className: "bg-amber-100 text-amber-900 border-amber-200" }
    case "entrega":
      return { label: "Entrega", icon: FileCheck, className: "bg-emerald-100 text-emerald-800 border-emerald-200" }
    default:
      return { label: "Otro", icon: CalendarDays, className: "bg-slate-100 text-slate-800 border-slate-200" }
  }
}

export const DayDrawer: React.FC<DayDrawerProps> = ({
  isOpen,
  onClose,
  dateStr,
  events,
  onRemoveEvent,
  onOpenAddEvent,
}) => {
  if (!dateStr) return null

  const parts = dateStr.split("-").map(Number)
  const year = parts[0] ?? 2026
  const month = parts[1] ?? 8
  const day = parts[2] ?? 11
  const dateObj = new Date(year, month - 1, day)
  const formattedDate = dateObj.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const dayEvents = events.filter((e) => e.date === dateStr)

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col h-full bg-white">
        {/* Header */}
        <SheetHeader className="p-5 border-b border-border bg-slate-50/50 pr-12">
          <SheetTitle className="text-base font-bold text-slate-900 capitalize leading-tight">
            {formattedDate}
          </SheetTitle>
          <SheetDescription className="text-xs text-slate-500">
            {dayEvents.length} {dayEvents.length === 1 ? "evento programado" : "eventos programados"} para este día
          </SheetDescription>
        </SheetHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {dayEvents.length === 0 ? (
            /* Estado Vacío (Empty State) */
            <div className="py-12 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
              <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <CalendarDays className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-slate-800">Sin eventos este día</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  No tienes clases, reuniones ni entregas agendadas para esta fecha.
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => onOpenAddEvent(dateStr)}
                className="mt-2 text-xs bg-slate-900 hover:bg-slate-800 text-white gap-1.5 font-medium"
              >
                <Plus className="h-3.5 w-3.5" />
                Añadir evento a este día
              </Button>
            </div>
          ) : (
            /* Event List */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Agenda del día
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenAddEvent(dateStr)}
                  className="h-7 text-xs gap-1 border-slate-200 text-slate-700"
                >
                  <Plus className="h-3 w-3" /> Añadir
                </Button>
              </div>

              {dayEvents.map((evt) => {
                const badge = getEventTypeBadge(evt.type)
                const BadgeIcon = badge.icon

                return (
                  <div
                    key={evt.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3 relative group"
                  >
                    {/* Event Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge variant="outline" className={cn("text-[10px] font-semibold px-2 py-0.5 gap-1", badge.className)}>
                            <BadgeIcon className="h-3 w-3" />
                            {badge.label}
                          </Badge>
                          {evt.courseName && (
                            <span className="text-[11px] text-slate-500 font-medium truncate">
                              {evt.courseName}
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                          {evt.title}
                        </h4>
                      </div>

                      {/* Quitar Evento Action Button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onRemoveEvent(evt.id)}
                        className="h-7 w-7 text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                        title="Quitar evento"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Time & Location */}
                    <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-800">
                          {evt.startTime} - {evt.endTime}
                        </span>
                      </div>

                      {evt.locationOrLink && (
                        <div className="flex items-center gap-2 text-slate-500">
                          {evt.locationOrLink.includes("http") || evt.locationOrLink.includes("meet") ? (
                            <Link2 className="h-3.5 w-3.5 text-sky-500 shrink-0" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate">{evt.locationOrLink}</span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {evt.description && (
                      <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                        {evt.description}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
