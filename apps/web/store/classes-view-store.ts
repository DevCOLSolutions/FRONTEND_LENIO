import { create } from "zustand"
import { persist } from "zustand/middleware"

export type ClassesView = "grid" | "list"

interface ClassesViewStore {
    view: ClassesView
    setView: (view: ClassesView) => void
}

/** Vista que eligió la persona para «Clases» (tarjetas o lista). Se recuerda en este navegador. */
export const useClassesViewStore = create<ClassesViewStore>()(
    persist(
        (set) => ({
            view: "grid",
            setView: (view) => set({ view }),
        }),
        { name: "lenio_classes_view" }
    )
)
