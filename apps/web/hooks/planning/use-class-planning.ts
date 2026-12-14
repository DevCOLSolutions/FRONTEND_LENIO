import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { planApi } from "@/lib/builderTemplate/document-api"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import type { Template } from "@/types/builderTemplate/template"
import type { TemplateInstanceStatus, TemplateFieldValueData } from "@/types/builderTemplate/template-instance"

export interface PlanningFormat {
    template: Template
    isPublished: boolean
}

/** Documentos del espacio que se pueden usar como formato de planeación: solo los que ya tienen versión publicada. */
export function usePlanningFormats() {
    const query = useTemplates()
    return {
        ...query,
        data: (query.data ?? [])
            .filter((t) => t.tienePublicada)
            .map((template): PlanningFormat => ({ template, isPublished: true })),
    }
}

export function useClassPlanningTemplate(classId: string) {
    return useQuery({
        queryKey: ["planning", "class-template", classId],
        queryFn: async () => (await planApi.getTemplate(classId)).template,
        enabled: Boolean(classId),
    })
}

export function useSetClassPlanningTemplate(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (templateId: string | null) => planApi.setTemplate(classId, templateId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "class-template", classId] }),
    })
}

export function useClassPlans(classId: string) {
    return useQuery({
        queryKey: ["planning", "plans", classId],
        queryFn: () => planApi.list(classId),
        enabled: Boolean(classId),
    })
}

export function usePlan(classId: string, planId: string) {
    return useQuery({
        queryKey: ["planning", "plan", planId],
        queryFn: () => planApi.get(classId, planId),
        enabled: Boolean(classId) && Boolean(planId),
    })
}

export function useCreatePlan(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: { templateId: string; title: string; periodId: string | null }) => planApi.create(classId, input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "plans", classId] }),
    })
}

export function useUpdatePlan(classId: string, planId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (changes: { values?: Record<string, TemplateFieldValueData>; title?: string; status?: TemplateInstanceStatus }) =>
            planApi.update(classId, planId, changes),
        onSuccess: (plan) => {
            queryClient.setQueryData(["planning", "plan", planId], plan)
            queryClient.invalidateQueries({ queryKey: ["planning", "plans", classId] })
        },
    })
}

export function useDeletePlan(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (planId: string) => planApi.remove(classId, planId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["planning", "plans", classId] }),
    })
}
