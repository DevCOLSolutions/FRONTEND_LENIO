"use client"

import { useWorkspaceStore } from "@/store/workspace-store"

/**
 * Indica si el espacio de trabajo activo es institucional.
 * Los espacios personales no tienen año escolar ni periodos académicos.
 */
export function useIsInstitutionalWorkspace(): boolean {
    const type = useWorkspaceStore((s) => s.active?.type)
    const value = String(type ?? "").toLowerCase()
    return value === "institutional" || value === "2" || (type as unknown) === 2
}
