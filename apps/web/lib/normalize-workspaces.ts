import type { Workspace } from "@/types/workspace"

type WorkspaceListResponse = Workspace[] | { data?: Workspace[]; workspaces?: Workspace[] } | undefined

/** Unifica la forma en que llegan los espacios y completa los identificadores y la apariencia faltantes. */
export function normalizeWorkspaces(res: WorkspaceListResponse): Workspace[] {
    let list: Workspace[] = []
    if (Array.isArray(res)) list = res
    else if (res && Array.isArray(res.data)) list = res.data
    else if (res && Array.isArray(res.workspaces)) list = res.workspaces

    return list.map((w) => ({
        ...w,
        nanoId: w.nanoId || w.publicId || "",
        publicId: w.publicId || w.nanoId || "",
        paletteId: w.paletteId || "default",
        iconId: w.iconId || "default",
    }))
}
