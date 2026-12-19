import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface AssistantStore {
    /** La barra del agente de Lenio está abierta. Empieza abierta y, si la persona la cierra, se queda cerrada en todas las páginas hasta que la abra. */
    open: boolean
    /** Altura (px desde arriba) a la que la persona dejó el botón; null = posición inicial. */
    buttonTop: number | null
    setOpen: (open: boolean) => void
    toggle: () => void
    setButtonTop: (top: number) => void
}

/** Estado del agente: la barra abierta o cerrada y dónde dejó la persona el botón; las dos cosas se recuerdan. */
export const useAssistantStore = create<AssistantStore>()(
    persist(
        (set) => ({
            open: true,
            buttonTop: null,
            setOpen: (open) => set({ open }),
            toggle: () => set((s) => ({ open: !s.open })),
            setButtonTop: (buttonTop) => set({ buttonTop }),
        }),
        {
            name: "lenio-assistant",
            storage: createJSONStorage(() => localStorage),
            partialize: (s) => ({ open: s.open, buttonTop: s.buttonTop }),
            skipHydration: true,
        }
    )
)
