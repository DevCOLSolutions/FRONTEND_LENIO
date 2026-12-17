import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { ClassPeriodUsage } from "@/types/gradebook"

/** Qué tiene registrado un periodo de la clase (notas, actividades, asistencia, tareas…). Solo consulta si `enabled`. */
export function useClassPeriodUsage(classId: string, periodId: string | undefined, enabled: boolean) {
    const routeParams = useParams<{ nanoId?: string }>()
    const active = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? active?.publicId ?? active?.nanoId ?? active?.id

    return useQuery({
        queryKey: ["class-period-usage", classId, periodId],
        queryFn: async () => {
            const response = await apiClient.get<any>(ENDPOINTS.classes.periods.usage(classId, periodId as string), {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return (response?.data || response) as ClassPeriodUsage
        },
        enabled: enabled && Boolean(periodId),
        // Se pide de nuevo cada vez que se abre el diálogo: lo registrado cambia.
        staleTime: 0,
    })
}
