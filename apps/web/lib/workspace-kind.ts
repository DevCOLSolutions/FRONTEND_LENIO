export type WorkspaceKind = "personal" | "collaborative" | "institutional"

/** El tipo de un espacio sin importar cómo llegue escrito (`"Personal"`, `"personal"` o el número de la API). */
export function workspaceKindOf(type: unknown): WorkspaceKind {
    const value = String(type ?? "").toLowerCase()
    if (value === "institutional" || value === "2") return "institutional"
    if (value === "collaborative" || value === "1") return "collaborative"
    return "personal"
}

export const WORKSPACE_KIND_LABEL: Record<WorkspaceKind, string> = {
    personal: "Espacio personal",
    collaborative: "Espacio colaborativo",
    institutional: "Espacio institucional",
}
