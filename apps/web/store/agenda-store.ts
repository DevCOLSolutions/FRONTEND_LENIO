import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import type { CalendarEventItem, CalendarViewType } from "@/types/agenda"

interface AgendaStore {
  /** Día que muestra la agenda; lo comparten el panel lateral y las vistas. */
  currentDate: Date
  setCurrentDate: (d: Date) => void
  /** Vista que eligió la persona (se recuerda). La semanal es la de inicio. */
  viewMode: CalendarViewType
  setViewMode: (v: CalendarViewType) => void
  /** Categorías apagadas en el panel lateral. */
  hiddenCategoryIds: ReadonlySet<string>
  toggleCategory: (id: string) => void
  showAllCategories: () => void
  /** Formulario de evento (se abre desde el panel lateral y desde las vistas). */
  isFormOpen: boolean
  editingEvent: CalendarEventItem | null
  formInitialDate: string | null
  openForm: (opts?: { event?: CalendarEventItem | null; date?: string | null }) => void
  closeForm: () => void
}

/** Solo la vista se guarda en el navegador; se rehidrata en el cliente para no romper el SSR. */
export const useAgendaStore = create<AgendaStore>()(
  persist(
    (set) => ({
      currentDate: new Date(),
      setCurrentDate: (d) => set({ currentDate: d }),
      viewMode: "week",
      setViewMode: (viewMode) => set({ viewMode }),
      hiddenCategoryIds: new Set<string>(),
      toggleCategory: (id) =>
        set((s) => {
          const next = new Set(s.hiddenCategoryIds)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          return { hiddenCategoryIds: next }
        }),
      showAllCategories: () => set({ hiddenCategoryIds: new Set<string>() }),
      isFormOpen: false,
      editingEvent: null,
      formInitialDate: null,
      openForm: (opts) => set({ isFormOpen: true, editingEvent: opts?.event ?? null, formInitialDate: opts?.date ?? null }),
      closeForm: () => set({ isFormOpen: false }),
    }),
    {
      name: "lenio_agenda_view",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ viewMode: s.viewMode }),
      skipHydration: true,
    }
  )
)
