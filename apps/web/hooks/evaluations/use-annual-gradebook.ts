import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { mapAnnualGradebook } from "@/lib/annual-gradebook"
import type { ClassAnnualGradebookResponse } from "@/types/gradebook"

export type {
    AnnualStudentPeriodGrade,
    AnnualGradebookStudentRow,
    AnnualGradebookData,
} from "@/lib/annual-gradebook"

/**
 * Sábana anual: una sola consulta; el backend consolida las notas de todos los periodos y la definitiva anual.
 * La clave empieza por "annual-gradebook" para refrescarse junto con el resto de la planilla al guardar notas.
 */
export function useAnnualGradebook(classId: string | undefined, options: { enabled?: boolean } = {}) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]

    const { data: setup, isLoading: isLoadingSetup } = useClassGradingSetup(classId)

    const query = useQuery({
        queryKey: ["annual-gradebook", classId, workspaceId],
        queryFn: () =>
            apiClient.get<ClassAnnualGradebookResponse>(ENDPOINTS.classes.gradebookAnnual(classId as string), { workspaceId }),
        enabled: Boolean(classId) && (options.enabled ?? true),
        staleTime: 30_000,
    })

    const data = useMemo(
        () => (query.data ? mapAnnualGradebook(query.data, setup?.performanceLevels ?? []) : undefined),
        [query.data, setup?.performanceLevels]
    )

    return { data, isLoading: query.isLoading || isLoadingSetup, isError: query.isError }
}
