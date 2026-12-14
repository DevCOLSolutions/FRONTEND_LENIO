import { useCallback } from "react"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { canManageDocument } from "@/lib/builderTemplate/document-permissions"

/** Devuelve una función que dice si la persona actual puede gestionar un documento según su autor. */
export function useCanManageDocument() {
    const userId = useAuthStore((s) => s.user?.id)
    const role = useWorkspaceStore((s) => s.active?.myRole)
    return useCallback((authorId?: string | null) => canManageDocument({ authorId, userId, role }), [userId, role])
}
