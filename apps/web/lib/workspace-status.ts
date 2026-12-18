import type { Workspace } from "@/types/workspace"

/** Estados en los que el servidor bloquea el espacio (`403 Workspace.Inactive`): solo se puede reactivarlo. */
export type InactiveStatus = "Suspended" | "Archived"

export function inactiveStatusOf(workspace?: Pick<Workspace, "status"> | null): InactiveStatus | null {
    const status = workspace?.status?.toLowerCase()
    if (status === "suspended") return "Suspended"
    if (status === "archived") return "Archived"
    return null
}
