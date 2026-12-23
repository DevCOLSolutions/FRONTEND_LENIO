import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

/** Datos básicos de la clase que el docente puede editar (PUT /classes/{id}). El resto se conserva en el servidor. */
export interface UpdateClassInput {
    name: string
    subject: string
    grade: string
    description: string | null
    /** Ids del catálogo del colegio; si se omiten, la clase conserva los que ya tiene. */
    gradeLevelId?: string
    subjectId?: string
    areaId?: string
    courseIdentifier?: string
    /** Color e ícono de la clase; si se omiten, se conservan. */
    colorHex?: string
    paletteId?: string
    iconId?: string
    icon?: string
}

export function useUpdateClass(classId: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: (input: UpdateClassInput) => apiClient.put(ENDPOINTS.classes.byId(classId), input, { workspaceId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["clase"] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
        },
    })
}
