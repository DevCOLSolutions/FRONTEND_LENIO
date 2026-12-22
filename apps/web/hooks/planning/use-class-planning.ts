import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { documentApi, planApi, type DocumentSummary } from "@/lib/builderTemplate/document-api"
import { planningFormats } from "@/lib/planning-formats"
import type { ClassPlan } from "@/types/planning"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"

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

/** Crea la planeación de un periodo antes de escribir en ella («Comenzar»). */
export function useStartPlan(classId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: { templateId: string; title: string; periodId: string }) => planApi.create(classId, input),
        onSuccess: (plan) => {
            queryClient.setQueryData(["planning", "plan", plan.id], plan)
            queryClient.setQueryData<ClassPlan[]>(["planning", "plans", classId], (plans = []) => [plan, ...plans])
        },
    })
}
