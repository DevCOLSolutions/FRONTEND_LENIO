import { create } from "zustand"
import type { Workspace } from "@/types/workspace"

interface WorkspaceStore {
    active: Workspace | null
    all: Workspace[]
    setActive: (workspace: Workspace) => void
    setAll: (workspaces: Workspace[]) => void
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
    active: null,
    all: [],
    setActive: (workspace) => set({ active: workspace }),
    setAll: (workspaces) => set({ all: workspaces }),
}))