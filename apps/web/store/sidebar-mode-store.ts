import { create } from "zustand"

export type SidebarDisplayMode = "expanded" | "collapsed" | "hover"

interface SidebarModeStore {
    mode: SidebarDisplayMode
    setMode: (mode: SidebarDisplayMode) => void
    cycleMode: () => void
}

const STORAGE_KEY = "lenio_sidebar_display_mode"

function getInitialMode(): SidebarDisplayMode {
    if (typeof window === "undefined") return "hover"
    try {
        const saved = localStorage.getItem(STORAGE_KEY) as SidebarDisplayMode
        if (saved === "expanded" || saved === "collapsed" || saved === "hover") {
            return saved
        }
    } catch {
        // Ignore localStorage error
    }
    return "hover"
}

export const useSidebarModeStore = create<SidebarModeStore>((set, get) => ({
    mode: typeof window !== "undefined" ? getInitialMode() : "hover",
    setMode: (mode) => {
        if (typeof window !== "undefined") {
            try {
                localStorage.setItem(STORAGE_KEY, mode)
            } catch {
                // Ignore
            }
        }
        set({ mode })
    },
    cycleMode: () => {
        const current = get().mode
        const next: SidebarDisplayMode =
            current === "hover" ? "expanded" : current === "expanded" ? "collapsed" : "hover"
        get().setMode(next)
    },
}))
