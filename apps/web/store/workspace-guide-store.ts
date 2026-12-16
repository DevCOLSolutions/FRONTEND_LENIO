import { create } from "zustand"
import { persist } from "zustand/middleware"

/** Ítems de la lista "Tu espacio está tomando forma" que todavía no se pueden saber por los datos. */
export type GuideFlag = "setupDone" | "aiExplored" | "resourceAdded"

export type HintKey = "repository" | "lab" | "ai" | "classes"

interface WorkspaceGuideState {
  /** Por espacio (nanoId). */
  byWorkspace: Record<string, Partial<Record<GuideFlag, boolean>> & { dismissed?: boolean }>
  /** Ayudas de primera vez ya vistas (por persona). */
  hintsSeen: HintKey[]
  mark: (workspaceId: string, flag: GuideFlag) => void
  setDismissed: (workspaceId: string, dismissed: boolean) => void
  markHintSeen: (key: HintKey) => void
}

/**
 * PROVISIONAL: se guarda en este navegador. Cuando el backend entregue
 * `GET /workspaces/{id}/onboarding` y `GET/PUT /auth/hints`, esto pasa a leerse del servidor
 * (ver docs/prompt-backend-onboarding.md).
 */
export const useWorkspaceGuideStore = create<WorkspaceGuideState>()(
  persist(
    (set) => ({
      byWorkspace: {},
      hintsSeen: [],
      mark: (workspaceId, flag) =>
        set((s) => ({ byWorkspace: { ...s.byWorkspace, [workspaceId]: { ...s.byWorkspace[workspaceId], [flag]: true } } })),
      setDismissed: (workspaceId, dismissed) =>
        set((s) => ({ byWorkspace: { ...s.byWorkspace, [workspaceId]: { ...s.byWorkspace[workspaceId], dismissed } } })),
      markHintSeen: (key) => set((s) => (s.hintsSeen.includes(key) ? s : { hintsSeen: [...s.hintsSeen, key] })),
    }),
    { name: "lenio-workspace-guide" }
  )
)
