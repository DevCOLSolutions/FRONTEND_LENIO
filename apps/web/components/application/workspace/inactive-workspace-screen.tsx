"use client"

import { useRouter } from "next/navigation"
import { useChangeWorkspaceStatus } from "@/hooks/workspace/use-change-workspace-status"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useWorkspaceStore } from "@/store/workspace-store"
import { inactiveStatusOf, type InactiveStatus } from "@/lib/workspace-status"
import type { Workspace } from "@/types/workspace"
import { InactiveWorkspaceCard } from "./inactive-workspace-card"

export function InactiveWorkspaceScreen({ workspace, status }: { workspace: Workspace; status: InactiveStatus }) {
    const router = useRouter()
    const all = useWorkspaceStore((s) => s.all)
    const change = useChangeWorkspaceStatus(workspace.nanoId)

    const other = all.find((w) => w.nanoId !== workspace.nanoId && !inactiveStatusOf(w))

    return (
        <div className="min-h-svh bg-muted/30">
            <InactiveWorkspaceCard
                workspaceName={workspace.name}
                status={status}
                isOwner={workspace.myRole?.toLowerCase() === "owner"}
                otherWorkspaceName={other?.name}
                busy={change.isPending}
                errorMessage={change.isError ? getApiErrorMessage(change.error, "No pudimos reactivar el espacio. Inténtalo de nuevo.") : null}
                onReactivate={() => change.mutate("Active")}
                onGoToOther={() => other && router.replace(`/w/${other.nanoId}`)}
            />
        </div>
    )
}
