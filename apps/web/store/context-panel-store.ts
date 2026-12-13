import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface ContextPanelStore {
    /** El panel contextual está visible (se conserva durante la sesión). */
    open: boolean
    setOpen: (open: boolean) => void
    toggle: () => void
}

/**
 * Estado del panel contextual. Se guarda en sessionStorage y se rehidrata en el
 * cliente (`persist.rehydrate()` en el layout) para no romper la hidratación de SSR.
 */
export const useContextPanelStore = create<ContextPanelStore>()(
    persist(
        (set) => ({
            open: true,
            setOpen: (open) => set({ open }),
            toggle: () => set((s) => ({ open: !s.open })),
        }),
        {
            name: "lenio_context_panel",
            storage: createJSONStorage(() => sessionStorage),
            skipHydration: true,
        }
    )
)
