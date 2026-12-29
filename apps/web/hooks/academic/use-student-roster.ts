import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient } from "@/lib/api"
import type { StudentRosterResult, StudentRosterReview } from "@/types/student-roster"

const ROSTER = "/student-roster"

function rosterForm(academicYearId: string, file: File): FormData {
    const form = new FormData()
    form.append("academicYearId", academicYearId)
    form.append("file", file)
    return form
}

/** Descarga la plantilla: una hoja por cada curso del año. */
export function useRosterTemplate() {
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: async ({ yearId, yearName }: { yearId: string; yearName: string }) => {
            const blob = await apiClient.blob(`${ROSTER}/template`, { workspaceId, params: { academicYearId: yearId } })
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = `Estudiantes ${yearName}.xlsx`
            link.click()
            URL.revokeObjectURL(url)
        },
    })
}

/** Revisa el archivo en el servidor. No guarda nada. */
export function useReviewRoster() {
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ yearId, file }: { yearId: string; file: File }) =>
            apiClient.upload<StudentRosterReview>(`${ROSTER}/review`, rosterForm(yearId, file), { workspaceId }),
    })
}

export function useImportRoster() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ yearId, file }: { yearId: string; file: File }) =>
            apiClient.upload<StudentRosterResult>(ROSTER, rosterForm(yearId, file), { workspaceId }),
        // Cambian los estudiantes, los cursos, las matrículas y las listas de las clases.
        onSuccess: () => queryClient.invalidateQueries(),
    })
}
