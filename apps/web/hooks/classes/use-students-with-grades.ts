import { useQueries } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { studentIdsWithGrades } from "@/lib/students-with-grades"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"

/**
 * Qué estudiantes tienen notas en algún periodo de la clase. El listado solo trae notas por periodo
 * (con "todos" no las calcula), así que se consulta cada uno. Si algo falla, `unknown` queda en true.
 */
export function useStudentsWithGrades(claseId: string, enabled: boolean) {
    const routeParams = useParams<{ nanoId: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId
    const setup = useClassGradingSetup(claseId)
    const periodIds = (setup.data?.academicPeriods ?? []).map((p) => p.id).filter((id): id is string => Boolean(id))

    const queries = useQueries({
        queries: periodIds.map((periodId) => ({
            queryKey: ["estudiantes-notas", claseId, workspaceId, periodId],
            queryFn: () => apiClient.get<unknown>(ENDPOINTS.classes.students(claseId, periodId), { workspaceId }),
            enabled,
            staleTime: 30_000,
            retry: false,
        })),
    })

    const isChecking = enabled && (setup.isLoading || queries.some((q) => q.isLoading))
    const unknown = setup.isError || queries.some((q) => q.isError)
    const ids = studentIdsWithGrades(queries.map((q) => q.data))

    return { isChecking, unknown, ids }
}
