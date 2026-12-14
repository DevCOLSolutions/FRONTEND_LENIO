import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { PlanningStorageService } from "@/lib/planning/planning-storage-service"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"
import { obtenerBorradorActivo, obtenerVersionPublicada } from "@/lib/builderTemplate/template-version-rules"
import type { Template } from "@/types/builderTemplate/template"
import type { TemplateVersion } from "@/types/builderTemplate/template-version"
import type { ClassPlan } from "@/types/planning"

/** La versión con la que se diligencia un formato: la publicada o, si aún no se publica, el borrador. */
export function pickFillableVersion(templateId: string): TemplateVersion | null {
    const versions = TemplateStorageService.getVersions(templateId)
    return obtenerVersionPublicada(versions) ?? obtenerBorradorActivo(versions) ?? versions[0] ?? null
}

export interface PlanningFormat {
    template: Template
    isPublished: boolean
}

/** Formatos del docente que se pueden usar como formato de planeación. */
export function usePlanningFormats() {
    return useQuery({
        queryKey: ["planning", "formats"],
        queryFn: (): PlanningFormat[] =>
            TemplateStorageService.getTemplates()
                .filter((t) => pickFillableVersion(t.id))
                .map((template) => ({
                    template,
                    isPublished: Boolean(obtenerVersionPublicada(TemplateStorageService.getVersions(template.id))),
                })),
    })
}

export function useClassPlanningTemplate(classId: string) {
    return useQuery({
        queryKey: ["planning", "class-template", classId],
        queryFn: () => {
            const templateId = PlanningStorageService.getClassTemplateId(classId)
            if (!templateId) return null
            return TemplateStorageService.getTemplates().find((t) => t.id === templateId) ?? null
        },
    })
}

export function useSetClassPlanningTemplate(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (templateId: string | null) => PlanningStorageService.setClassTemplateId(classId, templateId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "class-template", classId] }),
    })
}

export function useClassPlans(classId: string) {
    return useQuery({
        queryKey: ["planning", "plans", classId],
        queryFn: () =>
            PlanningStorageService.getPlans(classId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    })
}

export function usePlan(planId: string) {
    return useQuery({
        queryKey: ["planning", "plan", planId],
        queryFn: () => PlanningStorageService.getPlan(planId),
    })
}

export function useCreatePlan(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (input: { templateId: string; title: string; periodId: string | null; periodName: string | null }) => {
            const version = pickFillableVersion(input.templateId)
            if (!version) throw new Error("El formato aún no tiene contenido.")
            return PlanningStorageService.createPlan({ classId, versionId: version.id, ...input })
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "plans", classId] }),
    })
}

export function useUpdatePlan(planId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (changes: Partial<ClassPlan>) => PlanningStorageService.updatePlan(planId, changes),
        onSuccess: (plan) => {
            queryClient.setQueryData(["planning", "plan", planId], plan)
            if (plan) queryClient.invalidateQueries({ queryKey: ["planning", "plans", plan.classId] })
        },
    })
}

export function useDeletePlan(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (planId: string) => PlanningStorageService.deletePlan(planId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "plans", classId] }),
    })
}
