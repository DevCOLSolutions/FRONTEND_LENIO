import { create } from "zustand"

interface AcademicYearStore {
    // ID del año escolar seleccionado para la sesión actual
    selectedYearId: string | null
    // Permite al usuario alternar el año escolar visualizado en la aplicación
    setSelectedYearId: (id: string | null) => void
    // Resetear al cambiar de workspace
    reset: () => void
}

export const useAcademicYearStore = create<AcademicYearStore>((set) => ({
    selectedYearId: null,
    setSelectedYearId: (id) => set({ selectedYearId: id }),
    reset: () => set({ selectedYearId: null }),
}))
