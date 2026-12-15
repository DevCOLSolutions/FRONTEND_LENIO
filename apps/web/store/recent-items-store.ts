import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface RecentItem {
    id: string
    label: string
    href: string
    paletteId?: string | null
    colorHex?: string | null
    iconId?: string | null
}

const MAX_RECENTS = 4

interface RecentItemsState {
    /** Lo último que abrió el usuario, por espacio de trabajo. */
    byWorkspace: Record<string, RecentItem[]>
    push: (workspaceId: string, item: RecentItem) => void
    /** Quita un elemento que ya no existe. */
    remove: (workspaceId: string, itemId: string) => void
}

export const useRecentItemsStore = create<RecentItemsState>()(
    persist(
        (set) => ({
            byWorkspace: {},
            push: (workspaceId, item) =>
                set((state) => {
                    const current = state.byWorkspace[workspaceId] ?? []
                    if (current[0]?.id === item.id && current[0]?.label === item.label) return state
                    const next = [item, ...current.filter((i) => i.id !== item.id)].slice(0, MAX_RECENTS)
                    return { byWorkspace: { ...state.byWorkspace, [workspaceId]: next } }
                }),
            remove: (workspaceId, itemId) =>
                set((state) => {
                    const current = state.byWorkspace[workspaceId]
                    if (!current?.some((i) => i.id === itemId)) return state
                    return { byWorkspace: { ...state.byWorkspace, [workspaceId]: current.filter((i) => i.id !== itemId) } }
                }),
        }),
        { name: "lenio-recent-items" }
    )
)
