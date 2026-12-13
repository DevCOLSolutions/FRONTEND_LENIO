import { create } from "zustand"
import type { Workspace } from "@/types/workspace"

interface WorkspaceStore {
    active: Workspace | null
    all: Workspace[]
    setActive: (workspace: Workspace | null) => void
    setAll: (workspaces: Workspace[]) => void
}

function normalizeWorkspace(ws: Workspace): Workspace {
    const id = ws.nanoId || ws.publicId || ws.slug || ""
    return {
        ...ws,
        nanoId: ws.nanoId || id,
        publicId: ws.publicId || id,
    }
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
    active: null,
    all: [],
    setActive: (workspace) =>
        set({ active: workspace ? normalizeWorkspace(workspace) : null }),
    setAll: (workspaces) =>
        set({ all: workspaces.map(normalizeWorkspace) }),
}))