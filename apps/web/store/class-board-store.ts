import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface WidgetSize {
    /** Columnas que ocupa (1 a 4). */
    span?: number
    /** Alto en píxeles; sin valor, se ajusta al contenido. */
    height?: number
}

export interface ClassBoardLayout {
    order: string[]
    hidden: string[]
    sizes: Record<string, WidgetSize>
}

interface ClassBoardState {
    /** Distribución del Inicio de cada clase, guardada en este navegador. */
    byClass: Record<string, ClassBoardLayout>
    setOrder: (claseId: string, order: string[]) => void
    setSize: (claseId: string, widgetId: string, size: WidgetSize) => void
    hide: (claseId: string, widgetId: string) => void
    show: (claseId: string, widgetId: string) => void
    reset: (claseId: string) => void
}

const empty: ClassBoardLayout = { order: [], hidden: [], sizes: {} }

export const useClassBoardStore = create<ClassBoardState>()(
    persist(
        (set) => {
            const patch = (claseId: string, fn: (l: ClassBoardLayout) => ClassBoardLayout) =>
                set((s) => ({ byClass: { ...s.byClass, [claseId]: fn(s.byClass[claseId] ?? empty) } }))
            return {
                byClass: {},
                setOrder: (claseId, order) => patch(claseId, (l) => ({ ...l, order })),
                setSize: (claseId, id, size) =>
                    patch(claseId, (l) => ({ ...l, sizes: { ...l.sizes, [id]: { ...l.sizes[id], ...size } } })),
                hide: (claseId, id) => patch(claseId, (l) => ({ ...l, hidden: [...new Set([...l.hidden, id])] })),
                show: (claseId, id) => patch(claseId, (l) => ({ ...l, hidden: l.hidden.filter((h) => h !== id) })),
                reset: (claseId) => patch(claseId, () => empty),
            }
        },
        { name: "lenio-class-board" }
    )
)

export const emptyClassBoardLayout = empty
