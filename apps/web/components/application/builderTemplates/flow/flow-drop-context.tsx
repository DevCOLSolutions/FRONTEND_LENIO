"use client"

import { createContext, useContext, useSyncExternalStore } from "react"
import type { DropEdge, DropTarget } from "@/lib/builderTemplate/flow/flow-tree"

/**
 * Destino de lo que se arrastra. Vive fuera de React para que moverlo no vuelva a dibujar todo el documento:
 * cada bloque se suscribe solo a su propio borde y únicamente se redibuja cuando cambia.
 */
export interface DropStore {
    get: () => DropTarget | null
    set: (target: DropTarget | null) => void
    subscribe: (listener: () => void) => () => void
}

export function createDropStore(): DropStore {
    let current: DropTarget | null = null
    const listeners = new Set<() => void>()
    return {
        get: () => current,
        set: (target) => {
            if (JSON.stringify(target) === JSON.stringify(current)) return
            current = target
            listeners.forEach((listener) => listener())
        },
        subscribe: (listener) => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
    }
}

const EMPTY_STORE = createDropStore()

export const FlowDropContext = createContext<DropStore>(EMPTY_STORE)

function useSelect<T>(select: (target: DropTarget | null) => T): T {
    const store = useContext(FlowDropContext)
    return useSyncExternalStore(store.subscribe, () => select(store.get()), () => select(null))
}

/** Borde del bloque por el que caería lo que se arrastra, o null si el destino es otro. */
export const useDropEdge = (leafId: string): DropEdge | null =>
    useSelect((target) => (target?.kind === "leaf" && target.leafId === leafId ? target.edge : null))

/** ¿Se soltaría al final del documento? */
export const useDropAtEnd = (): boolean => useSelect((target) => target?.kind === "end")
