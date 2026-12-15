import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface AssistantStore {
    /** La barra del agente de Lenio está abierta. */
    open: boolean
    /** Altura (px desde arriba) a la que la persona dejó el botón; null = posición inicial. */
    buttonTop: number | null
    setOpen: (open: boolean) => void
    toggle: () => void
    setButtonTop: (top: number) => void
}

/** Estado del agente: la barra abierta o cerrada (solo en esta visita) y dónde dejó la persona el botón (se recuerda). */
export const useAssistantStore = create<AssistantStore>()(
    persist(
        (set) => ({
            open: false,
            buttonTop: null,
            setOpen: (open) => set({ open }),
            toggle: () => set((s) => ({ open: !s.open })),
            setButtonTop: (buttonTop) => set({ buttonTop }),
        }),
        {
            name: "lenio-assistant",
            storage: createJSONStorage(() => localStorage),
            partialize: (s) => ({ buttonTop: s.buttonTop }),
            skipHydration: true,
        }
    )
)
