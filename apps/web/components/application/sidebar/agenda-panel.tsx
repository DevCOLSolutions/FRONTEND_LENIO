"use client"

import { useState } from "react"
import { Pencil, Plus, Tag } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useCalendarEvents } from "@/hooks/agenda/use-calendar-events"
import { useEventCategories } from "@/hooks/agenda/use-event-categories"
import { CategoryPopover } from "@/components/application/calendar/category-popover"
import { eventColor, filterByVisibleCategories, upcomingEvents } from "@/lib/agenda/event-categories"
import { formatEventTimeRange } from "@/lib/calendar-utils"
import { useAgendaStore } from "@/store/agenda-store"
import { EmptyState } from "./workspace-panel-sections"

const UPCOMING_COUNT = 3
/** Cuántos días hacia adelante se buscan los próximos eventos. */
const UPCOMING_DAYS = 90

/** Panel de la agenda: crear evento, ver lo que viene y elegir qué categorías se muestran. */
export function AgendaPanel() {
  const setCurrentDate = useAgendaStore((s) => s.setCurrentDate)
  const hiddenIds = useAgendaStore((s) => s.hiddenCategoryIds)
  const toggleCategory = useAgendaStore((s) => s.toggleCategory)
  const showAll = useAgendaStore((s) => s.showAllCategories)
  const openForm = useAgendaStore((s) => s.openForm)
  const { data: categories = [], isLoading: loadingCategories } = useEventCategories()

  // El momento de la consulta se fija al montar el panel, no en cada render.
  const [range] = useState(() => {
    const now = new Date()
    return { now, fromUtc: now.toISOString(), toUtc: new Date(now.getTime() + UPCOMING_DAYS * 86_400_000).toISOString() }
  })
  const { data: upcomingRaw = [], isLoading: loadingUpcoming } = useCalendarEvents({ fromUtc: range.fromUtc, toUtc: range.toUtc })
  const upcoming = upcomingEvents(filterByVisibleCategories(upcomingRaw, hiddenIds), range.now, UPCOMING_COUNT)

  return (
    <div className="flex flex-col gap-5">
      <Button onClick={() => openForm({ date: null })} className="w-full">
        <Plus className="size-4" />
        Nuevo evento
      </Button>

      <section className="flex flex-col gap-1">
        <h2 className="px-2.5 text-sm font-medium text-foreground">Próximos eventos</h2>
        {loadingUpcoming ? (
          <Skeleton className="mx-2.5 h-14 rounded-lg" />
        ) : upcoming.length === 0 ? (
          <p className="px-2.5 text-sm text-muted-foreground">No tienes eventos próximos.</p>
        ) : (
          upcoming.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setCurrentDate(new Date(e.startAtUtc))}
              className="flex items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ backgroundColor: eventColor(e) || "var(--primary)" }} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block truncate text-sm text-foreground">{e.title}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {new Date(e.startAtUtc).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })} · {formatEventTimeRange(e)}
                </span>
              </span>
            </button>
          ))
        )}
      </section>

      <section className="flex flex-col gap-1">
        <div className="flex h-8 items-center justify-between px-2.5">
          <h2 className="text-sm font-medium text-foreground">Categorías</h2>
          <CategoryPopover>
            <Button variant="ghost" size="icon-sm" aria-label="Nueva categoría" title="Nueva categoría">
              <Plus className="size-4" />
            </Button>
          </CategoryPopover>
        </div>

        {loadingCategories ? (
          <Skeleton className="h-8 w-full rounded-lg" />
        ) : categories.length === 0 ? (
          <EmptyState icon={Tag} title="Sin categorías" description="Crea la primera con el botón “+”." />
        ) : (
          categories.map((c) => {
            const visible = !hiddenIds.has(c.id)
            return (
              <div key={c.id} className="group flex h-9 items-center gap-2.5 rounded-lg px-2.5 hover:bg-accent/60">
                <Checkbox
                  checked={visible}
                  onCheckedChange={() => toggleCategory(c.id)}
                  aria-label={`${visible ? "Ocultar" : "Mostrar"} ${c.name}`}
                  style={visible ? { backgroundColor: c.colorHex, borderColor: c.colorHex } : { borderColor: c.colorHex }}
                />
                <span className="flex-1 truncate text-sm text-muted-foreground group-hover:text-foreground">{c.name}</span>
                {c.eventsCount != null && <span className="text-xs text-muted-foreground group-hover:hidden">{c.eventsCount}</span>}
                <CategoryPopover category={c}>
                  <Button variant="ghost" size="icon-sm" aria-label={`Editar ${c.name}`} title="Editar categoría" className="hidden size-6 group-hover:inline-flex">
                    <Pencil className="size-3.5" />
                  </Button>
                </CategoryPopover>
              </div>
            )
          })
        )}

        {hiddenIds.size > 0 && (
          <Button variant="ghost" size="sm" className="justify-start text-muted-foreground" onClick={showAll}>
            Mostrar todas
          </Button>
        )}
      </section>
    </div>
  )
}
