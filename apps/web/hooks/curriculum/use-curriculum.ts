import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    CurriculumResponse,
    AreaItem,
    SubjectItem,
    CreateAreaPayload,
    UpdateSubjectPayload,
    ConfigureAreaWeightingPayload,
    CreateSubjectPayload,
    BulkCreateSubjectsPayload,
    CloneAnnualSubjectsPayload,
    CloneAnnualSubjectsResponse,
} from "@/types/curriculum"
import { sileo } from "sileo"

export interface UseCurriculumOptions {
    workspaceId?: string
    academicYear?: number
    academicYearId?: string
    includeInactive?: boolean
}

function normalizeSubject(raw: SubjectItem, fallbackAreaId: string): SubjectItem {
    return {
        ...raw,
        areaId: raw.areaId || fallbackAreaId,
        gradeId: raw.academicGradeId ?? raw.gradeId ?? null,
        academicGradeId: raw.academicGradeId ?? raw.gradeId ?? null,
        gradeName: raw.academicGradeName || raw.gradeName,
        isMandatory: raw.isMandatory !== false,
        type: raw.isMandatory === false ? "Optativa" : (raw.type || "Obligatoria"),
    }
}

function normalizeCurriculumResponse(
    raw: CurriculumResponse | null,
    academicYear?: number,
    academicYearId?: string
): CurriculumResponse | null {
    if (!raw) return null
    const areas = (raw.areas || []).map((area) => {
        const mappedSubjects = (area.subjects || [])
            .map((s) => normalizeSubject(s, area.id))
            .filter((s) => {
                if (!academicYear && !academicYearId) return true
                if (academicYearId && s.academicYearPublicId && s.academicYearPublicId === academicYearId) {
                    return true
                }
                if (academicYear && s.academicYear === academicYear) {
                    return true
                }
                return false
            })
        return {
            ...area,
            subjects: mappedSubjects,
        }
    })
    return {
        ...raw,
        areas,
    }
}

export function useCurriculum(optionsOrWorkspaceId?: string | UseCurriculumOptions) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const options: UseCurriculumOptions =
        typeof optionsOrWorkspaceId === "string"
            ? { workspaceId: optionsOrWorkspaceId }
            : (optionsOrWorkspaceId ?? {})

    const workspaceId = options.workspaceId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId
    const academicYear = options.academicYear
    const academicYearId = options.academicYearId
    const includeInactive = options.includeInactive ?? false

    return useQuery<CurriculumResponse | null>({
        queryKey: ["curriculum", workspaceId, academicYear ?? "all", academicYearId ?? "all", includeInactive],
        queryFn: async () => {
            if (!workspaceId) return null

            const params: Record<string, string> = {}
            if (academicYear && academicYear > 0) {
                params.academicYear = String(academicYear)
            }
            if (academicYearId) {
                params.academicYearId = academicYearId
            }
            if (includeInactive) {
                params.includeInactive = "true"
            }

            try {
                // Endpoint canónico del backend: /curriculum con X-Workspace-Id
                const res = await apiClient.get<CurriculumResponse>(ENDPOINTS.curriculum.get, {
                    params: Object.keys(params).length > 0 ? params : undefined,
                    workspaceId,
                    headers: {
                        "X-Workspace-Id": workspaceId,
                    },
                })
                return normalizeCurriculumResponse(res, academicYear, academicYearId)
            } catch {
                const fallbackRes = await apiClient.get<CurriculumResponse>(
                    ENDPOINTS.curriculum.byWorkspace(workspaceId),
                    {
                        params: Object.keys(params).length > 0 ? params : undefined,
                        workspaceId,
                        headers: {
                            "X-Workspace-Id": workspaceId,
                        },
                    }
                )
                return normalizeCurriculumResponse(fallbackRes, academicYear, academicYearId)
            }
        },
        enabled: !!workspaceId,
        staleTime: 1000 * 30, // 30 segundos
    })
}

export function useCreateArea() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: CreateAreaPayload) => {
            const res = await apiClient.post<AreaItem>(ENDPOINTS.curriculum.areas, payload, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return res
        },
        onSuccess: (newArea) => {
            if (!newArea) return
            const normalized: AreaItem = {
                ...newArea,
                subjects: newArea.subjects || [],
            }
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum", workspaceId] }, (old) => {
                if (!old) {
                    return {
                        educationSystem: null,
                        gradeLevels: [],
                        areas: [normalized],
                    }
                }
                const exists = old.areas.some((a) => a.id === normalized.id)
                return {
                    ...old,
                    areas: exists
                        ? old.areas.map((a) => (a.id === normalized.id ? normalized : a))
                        : [...old.areas, normalized],
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum", workspaceId] })
        },
    })
}

export function useUpdateArea() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ areaId, payload }: { areaId: string; payload: Partial<CreateAreaPayload> }) => {
            const res = await apiClient.put<AreaItem>(ENDPOINTS.curriculum.areaById(areaId), payload, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return res
        },
        onSuccess: (updatedArea, variables) => {
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum"] }, (old) => {
                if (!old) return old
                return {
                    ...old,
                    areas: old.areas.map((a) => (a.id === variables.areaId ? { ...a, ...((updatedArea as any)?.data || updatedArea || variables.payload) } : a)),
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            sileo.success({
                title: "Área actualizada",
                description: "Los datos del área curricular se han modificado con éxito.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al actualizar área",
                description: err?.response?.data?.detail || err?.message || "No fue posible actualizar el área.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export function useDeleteArea() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (areaId: string) => {
            await apiClient.delete<void>(ENDPOINTS.curriculum.areaById(areaId), {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return { id: areaId }
        },
        onSuccess: (_, areaId) => {
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum"] }, (old) => {
                if (!old) return old
                return {
                    ...old,
                    areas: old.areas.filter((a) => a.id !== areaId),
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            sileo.success({
                title: "Área eliminada",
                description: "El área curricular ha sido eliminada.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al eliminar área",
                description: err?.response?.data?.detail || err?.message || "No fue posible eliminar el área.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export const MANDATORY_COLOMBIAN_AREAS: CreateAreaPayload[] = [
    {
        name: "Ciencias Naturales y Educación Ambiental",
        code: "CNAT",
        order: 1,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Ciencias Sociales, Historia, Geografía y Democracia",
        code: "CSOC",
        order: 2,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Educación Artística y Cultural",
        code: "EART",
        order: 3,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Educación Ética y en Valores Humanos",
        code: "EETI",
        order: 4,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Educación Física, Recreación y Deportes",
        code: "EFIS",
        order: 5,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Educación Religiosa",
        code: "EREL",
        order: 6,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Humanidades, Lengua Castellana e Idiomas Extranjeros",
        code: "HUM",
        order: 7,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Matemáticas",
        code: "MAT",
        order: 8,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
    {
        name: "Tecnología e Informática",
        code: "TEC",
        order: 9,
        description: "Área fundamental y obligatoria según Art. 23 de la Ley General de Educación (Ley 115 de 1994).",
        isRequired: true,
    },
]

export function useBulkCreateAreas() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation<AreaItem[], any, CreateAreaPayload[] | void>({
        mutationFn: async (areasToCreate) => {
            const list = areasToCreate && areasToCreate.length > 0 ? areasToCreate : MANDATORY_COLOMBIAN_AREAS
            const results: AreaItem[] = []
            for (const area of list) {
                try {
                    const res = await apiClient.post<AreaItem>(ENDPOINTS.curriculum.areas, area, {
                        workspaceId,
                        headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                    })
                    if (res) {
                        results.push({
                            ...res,
                            subjects: res.subjects || [],
                        })
                    }
                } catch (err) {
                    console.error("Error creating area in bulk:", area.name, err)
                }
            }
            return results
        },
        onSuccess: (createdAreas) => {
            queryClient.invalidateQueries({ queryKey: ["curriculum", workspaceId] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            sileo.success({
                title: "Áreas obligatorias agregadas",
                description: `Se han configurado ${createdAreas.length} áreas fundamentales según la Ley 115 de 1994.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al agregar áreas",
                description: err?.message || "No fue posible registrar las áreas obligatorias.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export function useCreateCurriculumGradeLevel() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: {
            name: string
            order: number
            shortCode?: string | null
            description?: string | null
        }) => {
            const body = {
                name: payload.name,
                order: payload.order,
                shortCode: payload.shortCode ?? null,
                description: payload.description ?? null,
            }
            const res = await apiClient.post<any>(ENDPOINTS.curriculum.gradeLevels, body, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return res?.data ?? res
        },
        onSuccess: (newGrade) => {
            if (!newGrade) return
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum", workspaceId] }, (old) => {
                if (!old) return old
                const exists = (old.gradeLevels || []).some((g) => g.id === newGrade.id)
                const updated = exists
                    ? old.gradeLevels.map((g) => (g.id === newGrade.id ? newGrade : g))
                    : [...(old.gradeLevels || []), newGrade]
                return {
                    ...old,
                    gradeLevels: updated.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum", workspaceId] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades", workspaceId] })
        },
    })
}

export interface UpdateCurriculumSubjectParams {
    subjectId: string
    payload: UpdateSubjectPayload
}

/**
 * Hook para editar una asignatura curricular
 * PUT /api/v1/curriculum/subjects/{subjectId}
 */
export function useUpdateCurriculumSubject() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ subjectId, payload }: UpdateCurriculumSubjectParams) => {
            const body: Record<string, unknown> = {
                name: payload.name.trim(),
                order: payload.order !== undefined ? Number(payload.order) : 1,
                code: payload.code ? payload.code.trim() : null,
                description: payload.description ? payload.description.trim() : null,
                academicGradeId: payload.academicGradeId ?? null,
                weeklyHours: payload.weeklyHours !== undefined ? Number(payload.weeklyHours) : null,
                weightPercentage: payload.weightPercentage !== undefined ? payload.weightPercentage : null,
                isRequiredForAreaApproval:
                    payload.isRequiredForAreaApproval !== undefined ? Boolean(payload.isRequiredForAreaApproval) : false,
                isMandatory: payload.isMandatory !== undefined ? Boolean(payload.isMandatory) : true,
                isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
                areaId: payload.areaId ?? null,
                academicYearPublicId: payload.academicYearPublicId ?? null,
                clearWeightPercentage: payload.clearWeightPercentage ?? false,
            }
            if (payload.academicYear !== undefined && payload.academicYear > 0) {
                body.academicYear = payload.academicYear
            }
            const res = await apiClient.put<any>(ENDPOINTS.curriculum.subjectById(subjectId), body, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return res?.data ?? res
        },
        onSuccess: (updatedSubject) => {
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            sileo.success({
                title: "Asignatura actualizada",
                description: `La asignatura "${updatedSubject?.name || "Asignatura"}" ha sido actualizada correctamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible actualizar la asignatura."

            sileo.error({
                title: "Error al actualizar asignatura",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

/**
 * Hook para eliminar una asignatura curricular
 * DELETE /api/v1/curriculum/subjects/{subjectId}
 */
export function useDeleteCurriculumSubject() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (subjectId: string) => {
            await apiClient.delete<void>(ENDPOINTS.curriculum.subjectById(subjectId), {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return { id: subjectId }
        },
        onSuccess: (_, subjectId) => {
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum"] }, (old) => {
                if (!old) return old
                return {
                    ...old,
                    areas: (old.areas || []).map((area) => ({
                        ...area,
                        subjects: (area.subjects || []).filter((s) => s.id !== subjectId),
                    })),
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            sileo.success({
                title: "Asignatura eliminada",
                description: "La asignatura ha sido eliminada del plan de estudios.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible eliminar la asignatura."

            sileo.error({
                title: "Error al eliminar asignatura",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export interface CreateSubjectParams {
    areaId: string
    payload: CreateSubjectPayload
}

/**
 * Hook para crear una asignatura dentro de un área curricular
 * POST /api/v1/curriculum/areas/{areaId}/subjects
 */
export function useCreateSubject() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ areaId, payload }: CreateSubjectParams) => {
            const body: Record<string, unknown> = {
                name: payload.name.trim(),
                order: typeof payload.order === "number" ? payload.order : 1,
                code: payload.code ? payload.code.trim() : null,
                description: payload.description ? payload.description.trim() : null,
                academicGradeId: payload.academicGradeId || null,
                weeklyHours: payload.weeklyHours !== null && payload.weeklyHours !== undefined ? Number(payload.weeklyHours) : null,
                weightPercentage:
                    payload.weightPercentage !== null && payload.weightPercentage !== undefined
                        ? Number(payload.weightPercentage)
                        : null,
                isRequiredForAreaApproval: payload.isRequiredForAreaApproval ?? false,
                isMandatory: payload.isMandatory !== false,
                academicYearPublicId: payload.academicYearPublicId ?? null,
            }
            if (typeof payload.academicYear === "number" && payload.academicYear > 0) {
                body.academicYear = payload.academicYear
            }

            const res = await apiClient.post<any>(ENDPOINTS.curriculum.subjects(areaId), body, {
                workspaceId,
                headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
            })
            return res?.data ?? res
        },
        onSuccess: (newSubject, variables) => {
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            sileo.success({
                title: "Asignatura registrada",
                description: `La asignatura "${newSubject?.name || variables.payload.name}" ha sido agregada exitosamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible registrar la asignatura."

            sileo.error({
                title: "Error al crear asignatura",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export interface BulkCreateSubjectsParams {
    areaId: string
    payload: BulkCreateSubjectsPayload
}

/**
 * Hook para asignar/crear una asignatura en uno o múltiples grados escolares del año lectivo
 * POST /api/v1/curriculum/areas/{areaId}/subjects/bulk
 */
export function useBulkCreateSubjects() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ areaId, payload }: BulkCreateSubjectsParams) => {
            const body: Record<string, unknown> = {
                name: payload.name.trim(),
                order: typeof payload.order === "number" ? payload.order : 0,
                code: payload.code ? payload.code.trim() : null,
                description: payload.description ? payload.description.trim() : null,
                academicGradeIds: payload.academicGradeIds && payload.academicGradeIds.length > 0 ? payload.academicGradeIds : null,
                weeklyHours: payload.weeklyHours !== null && payload.weeklyHours !== undefined ? Number(payload.weeklyHours) : null,
                weightPercentage:
                    payload.weightPercentage !== null && payload.weightPercentage !== undefined
                        ? Number(payload.weightPercentage)
                        : null,
                isRequiredForAreaApproval: payload.isRequiredForAreaApproval ?? false,
                isMandatory: payload.isMandatory !== false,
                academicYearPublicId: payload.academicYearPublicId ?? null,
            }
            if (typeof payload.academicYear === "number" && payload.academicYear > 0) {
                body.academicYear = payload.academicYear
            }

            try {
                const res = await apiClient.post<any>(ENDPOINTS.curriculum.subjectsBulk(areaId), body, {
                    workspaceId,
                    headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                })
                const extracted = res?.data ?? res
                return Array.isArray(extracted) ? (extracted as SubjectItem[]) : ([extracted] as SubjectItem[])
            } catch (err: any) {
                const status = err?.status ?? err?.statusCode ?? err?.response?.status
                if (status !== 404 && status !== 405) {
                    throw err
                }
                // Fallback secuencial si el proceso de Lenio.Api aún no se ha recargado
                const targets =
                    payload.academicGradeIds && payload.academicGradeIds.length > 0
                        ? payload.academicGradeIds
                        : [null]
                const created: SubjectItem[] = []
                let idx = payload.order ?? 1
                for (const gradeId of targets) {
                    const singleRes = await apiClient.post<any>(
                        ENDPOINTS.curriculum.subjects(areaId),
                        {
                            name: payload.name.trim(),
                            order: idx++,
                            academicYear: payload.academicYear,
                            academicYearPublicId: payload.academicYearPublicId ?? null,
                            code: payload.code ? payload.code.trim() : null,
                            description: payload.description ? payload.description.trim() : null,
                            academicGradeId: gradeId,
                            weeklyHours: payload.weeklyHours ?? null,
                            weightPercentage: payload.weightPercentage ?? null,
                            isRequiredForAreaApproval: payload.isRequiredForAreaApproval ?? false,
                            isMandatory: payload.isMandatory !== false,
                        },
                        {
                            workspaceId,
                            headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                        }
                    )
                    created.push((singleRes?.data ?? singleRes) as SubjectItem)
                }
                return created
            }
        },
        onSuccess: (createdList, variables) => {
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            const count = Array.isArray(createdList) ? createdList.length : 1
            sileo.success({
                title: "Asignatura asignada",
                description:
                    count > 1
                        ? `"${variables.payload.name}" se asignó a ${count} grados escolares en el año lectivo.`
                        : `La asignatura "${variables.payload.name}" fue registrada exitosamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible registrar la asignatura."

            sileo.error({
                title: "Error al asignar asignatura",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

/**
 * Hook para clonar las asignaturas anuales de un año escolar a otro
 * POST /api/v1/curriculum/clone-year
 */
export function useCloneAnnualSubjects() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: CloneAnnualSubjectsPayload) => {
            try {
                const res = await apiClient.post<any>(ENDPOINTS.curriculum.cloneYear, payload, {
                    workspaceId,
                    headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                })
                return (res?.data ?? res) as CloneAnnualSubjectsResponse
            } catch (err: any) {
                const status = err?.status ?? err?.statusCode ?? err?.response?.status
                if ((status !== 404 && status !== 405) || !workspaceId || !payload.sourceAcademicYear || !payload.targetAcademicYear) {
                    throw err
                }
                // Fallback cliente si Lenio.Api aún no se ha recargado
                const sourceCurriculum = await apiClient.get<CurriculumResponse>(ENDPOINTS.curriculum.get, {
                    params: { academicYear: String(payload.sourceAcademicYear) },
                    workspaceId,
                    headers: { "X-Workspace-Id": workspaceId },
                })
                let clonedCount = 0
                for (const area of sourceCurriculum?.areas || []) {
                    const sourceSubjects = (area.subjects || []).filter(
                        (s) => s.academicYear === payload.sourceAcademicYear && s.isActive !== false
                    )
                    for (const sub of sourceSubjects) {
                        await apiClient.post<any>(
                            ENDPOINTS.curriculum.subjects(area.id),
                            {
                                name: sub.name,
                                order: sub.order ?? 1,
                                academicYear: payload.targetAcademicYear,
                                academicYearPublicId: payload.targetAcademicYearPublicId ?? null,
                                code: sub.code ?? null,
                                description: sub.description ?? null,
                                academicGradeId: sub.academicGradeId ?? sub.gradeId ?? null,
                                weeklyHours: sub.weeklyHours ?? null,
                                weightPercentage: sub.weightPercentage ?? null,
                                isRequiredForAreaApproval: sub.isRequiredForAreaApproval ?? false,
                                isMandatory: sub.isMandatory !== false,
                            },
                            {
                                workspaceId,
                                headers: { "X-Workspace-Id": workspaceId },
                            }
                        )
                        clonedCount++
                    }
                }
                return {
                    clonedCount,
                    skippedCount: 0,
                    sourceAcademicYear: payload.sourceAcademicYear,
                    targetAcademicYear: payload.targetAcademicYear,
                }
            }
        },
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            sileo.success({
                title: "Plan de estudios copiado",
                description: `Se copiaron ${result?.clonedCount ?? 0} asignaturas al año escolar ${result?.targetAcademicYear ?? ""}.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible copiar el plan de estudios anual."

            sileo.error({
                title: "Error al copiar asignaturas",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}

export interface ConfigureAreaWeightingParams {
    areaId: string
    payload: ConfigureAreaWeightingPayload
}

/**
 * Hook para configurar la ponderacin y regla de evaluacin de un rea curricular
 * PUT /api/v1/curriculum/areas/{areaId}/weighting
 */
export function useConfigureAreaWeighting() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ areaId, payload }: ConfigureAreaWeightingParams) => {
            const res = await apiClient.put<any>(
                ENDPOINTS.curriculum.areaWeighting(areaId),
                payload,
                {
                    workspaceId,
                    headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                }
            )
            return res?.data ?? res
        },
        onSuccess: (updatedArea, variables) => {
            queryClient.setQueriesData<CurriculumResponse | null>({ queryKey: ["curriculum"] }, (old) => {
                if (!old) return old
                return {
                    ...old,
                    areas: old.areas.map((area) =>
                        area.id === variables.areaId ? { ...area, ...(updatedArea?.data || updatedArea || {}) } : area
                    ),
                }
            })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            sileo.success({
                title: "Ponderacin configurada",
                description: "La regla de evaluacin y ponderaciones del rea se actualizaron con xito.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: any) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible configurar la ponderacin del rea."

            sileo.error({
                title: "Error al configurar ponderacin",
                description: errorMessage,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
    })
}
