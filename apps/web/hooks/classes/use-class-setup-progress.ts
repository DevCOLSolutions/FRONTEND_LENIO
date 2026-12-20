import { useMemo } from "react"
import { useQueries } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { buildSetupSteps, type SetupStep } from "@/lib/class-setup-progress"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { Clase } from "@/types/classes"
import type { ClassPeriodUsage } from "@/types/gradebook"
import { useClassFiles } from "@/hooks/classes/use-clase-details-repository"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassEvaluationSchemes } from "@/hooks/evaluations/use-evaluation-schemes"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useTareas } from "@/hooks/homeworks/use-homeworks"

/** Qué le falta configurar a la clase. Se calcula con datos existentes; no guarda nada. */
export function useClassSetupProgress(clase: Clase): { steps: SetupStep[]; isLoading: boolean } {
    const classId = clase.id || clase.nanoId
    const routeParams = useParams<{ nanoId?: string }>()
    const active = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? active?.publicId ?? active?.nanoId ?? active?.id

    const { data: setup, isLoading: loadingSetup } = useClassGradingSetup(classId)
    const { data: students, isLoading: loadingStudents } = useEstudiantes(classId)
    const { data: schemes, isLoading: loadingSchemes } = useClassEvaluationSchemes(classId, undefined, false)
    const { data: tareas } = useTareas(classId)
    const folderId = clase.folderNodePublicId ?? clase.sharedFolderNodePublicId ?? null
    const { data: files, isLoading: loadingFiles } = useClassFiles(folderId)

    const periods = setup?.academicPeriods ?? []
    const usages = useQueries({
        queries: periods
            .filter((p) => p.id)
            .map((p) => ({
                queryKey: ["class-period-usage", classId, p.id],
                queryFn: async () => {
                    const response = await apiClient.get<{ data?: ClassPeriodUsage } & ClassPeriodUsage>(ENDPOINTS.classes.periods.usage(classId, p.id as string), {
                        workspaceId,
                        headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                    })
                    return (response?.data || response) as ClassPeriodUsage
                },
                staleTime: 30_000,
            })),
    })
    const usagesReady = usages.every((u) => !u.isLoading)
    const scheduleCount = usages.filter((u) => (u.data?.scheduleSlotsCount ?? 0) > 0).length
    const descriptorsCount = usages.filter((u) => u.data?.hasDescriptors).length

    // Una planilla cuenta solo si tiene estructura (ejes o actividades), no por existir el esquema vacío
    const planillaCount = periods.filter((p) => (schemes ?? []).some((sc) => !sc.isTemplate && (sc.academicPeriodId ?? sc.periodId) === p.id && (sc.nodesCount ?? 0) > 0)).length

    const steps = useMemo(
        () =>
            buildSetupSteps({
                periods,
                levelsCount: setup?.performanceLevels?.length ?? 0,
                minGrade: setup?.minGrade,
                maxGrade: setup?.maxGrade,
                passingGrade: setup?.passingGrade,
                decimalPlaces: setup?.decimalPlaces,
                studentsCount: students?.items?.length ?? clase.estudiantesCount ?? 0,
                periodsWithPlanilla: loadingSchemes ? null : planillaCount,
                periodsWithSchedule: usagesReady ? scheduleCount : null,
                periodsWithDescriptors: usagesReady ? descriptorsCount : null,
                resourcesCount: folderId && loadingFiles ? null : (files ?? []).filter((f) => f.type !== "folder" || (f.childrenCount ?? 0) > 0).length,
                tasksCount: tareas?.length ?? 0,
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [setup, students, tareas, schemes, loadingSchemes, planillaCount, files, loadingFiles, folderId, usagesReady, scheduleCount, descriptorsCount, clase.estudiantesCount]
    )

    return { steps, isLoading: loadingSetup || loadingStudents }
}
