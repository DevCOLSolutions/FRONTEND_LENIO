import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { buildSetupSteps, CLASS_SETUP_PROGRESS_KEY, type SetupStep } from "@/lib/class-setup-progress"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { Clase } from "@/types/classes"

/** Conteos que entrega el backend (GET /classes/{classId}/setup-progress). */
export interface ClassSetupProgressDto {
    classId: string
    periodsCount: number
    periodsWithDatesCount: number
    performanceLevelsCount: number
    minGrade: number
    maxGrade: number
    passingGrade: number
    decimalPlaces: number
    studentsCount: number
    periodsWithEvaluationStructureCount: number
    periodsWithScheduleCount: number
    periodsWithDescriptorsCount: number
    resourcesCount: number
    assignmentsCount: number
}

/** Qué le falta configurar a la clase. Lo cuenta el servidor; aquí no se guarda nada. */
export function useClassSetupProgress(clase: Clase): { steps: SetupStep[]; isLoading: boolean } {
    const classId = clase.id || clase.nanoId
    const routeParams = useParams<{ nanoId?: string }>()
    const active = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? active?.publicId ?? active?.nanoId ?? active?.id

    const { data, isLoading } = useQuery({
        queryKey: [CLASS_SETUP_PROGRESS_KEY, classId],
        queryFn: async () => {
            const response = await apiClient.get<{ data?: ClassSetupProgressDto } & ClassSetupProgressDto>(ENDPOINTS.classes.setupProgress(classId), {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return (response?.data || response) as ClassSetupProgressDto
        },
        enabled: Boolean(classId),
        // Siempre al día: se vuelve a pedir al entrar al tablero y al volver a la pestaña
        staleTime: 0,
        refetchOnMount: "always",
        refetchOnWindowFocus: true,
    })

    const steps = useMemo(
        () =>
            buildSetupSteps({
                periodsCount: data?.periodsCount ?? 0,
                periodsWithDatesCount: data?.periodsWithDatesCount ?? 0,
                levelsCount: data?.performanceLevelsCount ?? 0,
                minGrade: data?.minGrade,
                maxGrade: data?.maxGrade,
                passingGrade: data?.passingGrade,
                decimalPlaces: data?.decimalPlaces,
                studentsCount: data?.studentsCount ?? 0,
                periodsWithPlanilla: data?.periodsWithEvaluationStructureCount ?? 0,
                periodsWithSchedule: data?.periodsWithScheduleCount ?? 0,
                periodsWithDescriptors: data?.periodsWithDescriptorsCount ?? 0,
                resourcesCount: data?.resourcesCount ?? 0,
                tasksCount: data?.assignmentsCount ?? 0,
            }),
        [data]
    )

    return { steps, isLoading }
}
