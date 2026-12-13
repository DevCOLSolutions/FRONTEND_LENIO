import { create } from "zustand"
import { Tarea } from "@/types/homeworks"

/**
 * Tareas creadas desde la interfaz mientras el backend no tenga endpoint de tareas.
 * Viven solo en memoria: se pierden al recargar la página.
 */
interface LocalHomeworksStore {
    byClase: Record<string, Tarea[]>
    add: (claseId: string, tarea: Tarea) => void
}

export const useLocalHomeworksStore = create<LocalHomeworksStore>((set) => ({
    byClase: {},
    add: (claseId, tarea) =>
        set((s) => ({ byClase: { ...s.byClase, [claseId]: [tarea, ...(s.byClase[claseId] ?? [])] } })),
}))
