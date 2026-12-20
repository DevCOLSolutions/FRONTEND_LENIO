import { create } from "zustand"
import { persist } from "zustand/middleware"

export type SchoolYearsView = "list" | "grid"

interface SchoolYearsViewStore {
    view: SchoolYearsView
    setView: (view: SchoolYearsView) => void
}

/** Vista que eligió la persona para «Años escolares» (lista o tarjetas). Se recuerda en este navegador. */
export const useSchoolYearsViewStore = create<SchoolYearsViewStore>()(
    persist(
        (set) => ({
            view: "list",
            setView: (view) => set({ view }),
        }),
        { name: "lenio_school_years_view" }
    )
)
