import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import type { CopyYearDraft, CopyYearResult } from "@/lib/academic/copy-school-year"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"

const MISSING = "/academic-structure/missing-classes"

/** Cuántas clases le faltan al colegio según sus cursos y su plan. Solo se pregunta a quien puede crearlas. */
export function useMissingClasses(academicYearId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    const canManage = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    return useQuery({
        queryKey: queryKeys.missingClasses(workspaceId, academicYearId),
        queryFn: () => apiClient.get<{ count: number }>(MISSING, { workspaceId, params: { academicYearId } }),
        enabled: Boolean(workspaceId && academicYearId) && isInstitutional && canManage,
        retry: false,
    })
}

export function useCreateMissingClasses() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (academicYearId: string) => apiClient.post<{ created: number }>(MISSING, { academicYearId }, { workspaceId }),
        // También cambian las carpetas del repositorio y los conteos del año.
        onSuccess: () => queryClient.invalidateQueries(),
    })
}

/** Crea el año siguiente con la estructura de otro. */
export function useCopySchoolYear() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (body: CopyYearDraft & { sourceYearId: string }) =>
            apiClient.post<CopyYearResult>("/academic-structure/copy-year", body, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries(),
    })
}

/** `teacherId` vacío deja la clase sin docente. */
export function useAssignClassTeachers() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (classes: { classId: string; teacherId: string | null }[]) =>
            apiClient.put<void>("/academic-structure/class-teachers", { classes }, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.classes.all() }),
    })
}
