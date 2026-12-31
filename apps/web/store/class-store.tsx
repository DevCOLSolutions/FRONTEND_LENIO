import { create } from "zustand"
import { Clase } from "@/types/classes"

interface ClaseStore {
    active: Clase | null
    setActive: (clase: Clase | null) => void
}

export const useClaseStore = create<ClaseStore>((set) => ({
    active: null,
    setActive: (clase) => set({ active: clase }),
}))

/** La persona puede ver la clase abierta (por su cargo o porque dirige el curso), pero solo su docente la cambia. */
export const useIsConsultingClass = () => useClaseStore((s) => s.active?.canEdit === false)
