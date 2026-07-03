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