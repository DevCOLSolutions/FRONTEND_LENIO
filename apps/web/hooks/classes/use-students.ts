import { Estudiante, ClassStudentDto, mapStudentDtoToEstudiante } from "@/types/student"
import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { isTransferred } from "@/lib/student-active"

export interface EstudiantesResponse {
    items: Estudiante[]
}

/** Fuera del componente para que TanStack Query no recalcule en cada render. */
const withoutTransferred = (data: EstudiantesResponse) => ({ items: data.items.filter((s) => !isTransferred(s)) })

export function useEstudiantes(claseId?: string, periodId?: string | null, { includeTransferred = false } = {}) {
    const routeParams = useParams<{ nanoId: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["estudiantes", claseId, workspaceId, periodId],
        queryFn: async () => {
            if (!claseId) return { items: [] }

            try {
                const endpoint = ENDPOINTS.classes.students(claseId, periodId)
                const res = await apiClient.get<
                    | { data?: ClassStudentDto[]; items?: ClassStudentDto[] }
                    | ClassStudentDto[]
                    | Estudiante[]
                >(endpoint, {
                    workspaceId,
                })

                let rawList: any[] = []
                if (Array.isArray(res)) {
                    rawList = res
                } else if (res && typeof res === "object") {
                    if (Array.isArray((res as any).data)) rawList = (res as any).data
                    else if (Array.isArray((res as any).items)) rawList = (res as any).items
                }

                const items = rawList.map((item) => mapStudentDtoToEstudiante(item, claseId))
                return { items }
            } catch (err) {
                console.error("Error al obtener estudiantes de la clase:", err)
                return { items: [] }
            }
        },
        enabled: Boolean(claseId),
        // Quien se trasladó ya no cuenta en asistencia, planilla, tareas ni dinámicas
        select: includeTransferred ? undefined : withoutTransferred,
        // Al cambiar de periodo se ven los de antes mientras llegan los nuevos, sin parpadeo; nunca los de otra clase.
        placeholderData: (previous: EstudiantesResponse | undefined, query) => (query?.queryKey[1] === claseId ? previous : undefined),
        retry: false,
    })
}