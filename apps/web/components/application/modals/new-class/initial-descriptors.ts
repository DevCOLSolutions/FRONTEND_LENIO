import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { ClassGradingSetup, PerformanceDescriptorDto } from "@/types/gradebook"
import { PerformanceLevelItem } from "./types"

/** Los descriptores que el docente escribió en la escala, uno por nivel; los niveles sin texto no se envían. */
export function descriptorsFromLevels(levels: PerformanceLevelItem[]): PerformanceDescriptorDto[] {
    return levels
        .filter((l) => l.description?.trim())
        .map((l) => ({ levelName: l.name, descriptorText: l.description!.trim(), recommendations: "" }))
}

/**
 * Deja esos descriptores como punto de partida de cada periodo de la clase recién creada.
 * No frena la creación: si algo falla, el docente los escribe después en los ajustes de la clase.
 */
export async function saveInitialPeriodDescriptors(classId: string, descriptors: PerformanceDescriptorDto[]): Promise<void> {
    if (descriptors.length === 0) return
    const active = useWorkspaceStore.getState().active
    const workspaceId = active?.publicId ?? active?.nanoId ?? active?.id
    const headers: Record<string, string> = workspaceId ? { "X-Workspace-Id": workspaceId } : {}
    const options = { workspaceId, headers }
    try {
        const response = await apiClient.get<any>(ENDPOINTS.classes.gradingSetup(classId), options)
        const setup: ClassGradingSetup = response?.data || response
        await Promise.all(
            (setup?.academicPeriods ?? []).filter((p) => p.id).map((p) => apiClient.put<any>(ENDPOINTS.classes.periods.descriptors(classId, p.id as string), { descriptors }, options))
        )
    } catch (err) {
        console.error("No se pudieron dejar los descriptores iniciales de los periodos:", err)
    }
}
