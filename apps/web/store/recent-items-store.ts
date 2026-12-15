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
        }),
        { name: "lenio-recent-items" }
    )
)
