import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { documentApi, planApi, type DocumentSummary } from "@/lib/builderTemplate/document-api"
import { planningFormats } from "@/lib/planning-formats"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import type { TemplateInstanceStatus, TemplateFieldValueData } from "@/types/builderTemplate/template-instance"

/** Formatos del docente para planear, incluidos los que aún no se han publicado. */
export function usePlanningFormats() {
    const query = useTemplates()
    return { ...query, data: planningFormats(query.data ?? []) }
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
        mutationFn: async (format: DocumentSummary) => {
            // La clase necesita una versión publicada: si solo hay borrador, se publica al elegirlo.
            if (!format.tienePublicada) {
                const draft = (await documentApi.versions(format.id)).find((v) => v.status === "draft")
                if (draft) await documentApi.publish(format.id, draft.id)
            }
            return planApi.setTemplate(classId, format.id)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["planning", "class-template", classId] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
        },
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
