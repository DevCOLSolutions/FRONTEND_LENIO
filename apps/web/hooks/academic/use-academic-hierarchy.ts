import { queryKeys } from "@/lib/query-keys"
import { toCourseCapacity } from "@/lib/academic/course-capacity"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ApiError } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { CurriculumResponse, GradeLevel } from "@/types/curriculum"
import {
    EducationalStage,
    AcademicGrade,
    CreateAcademicGradePayload,
    UpdateAcademicGradePayload,
    CourseGroup,
    CreateCourseGroupPayload,
    UpdateCourseGroupPayload,
    StudentDirectoryItem,
    PagedResult,
    RegisterStudentPayload,
    EnrollBatchPayload,
    EnrollStudentInAcademicYearPayload,
    StudentAcademicPlacementResponse,
    WithdrawStudentPayload,
    TransferStudentPayload,
} from "@/types/academic-hierarchy"
import { sileo } from "sileo"

type GradeLevelLike = GradeLevel & { coursesCount?: number }

type ApiErrorLike = Partial<ApiError> & {
    statusCode?: number
    response?: { status?: number; data?: { detail?: string; message?: string; status?: number } }
}

type UnknownRecord = Record<string, unknown>

function extractData<T>(res: unknown): T {
    if (!res) return res as unknown as T
    if (Array.isArray(res)) return res as unknown as T
    if (typeof res === "object") {
        const payload = res as { data?: unknown; items?: unknown }
        if ("data" in payload && payload.data !== undefined) {
            const nested = payload.data
            if (nested && typeof nested === "object" && "items" in nested && Array.isArray((nested as { items?: unknown }).items)) {
                return (nested as { items: unknown[] }).items as unknown as T
            }
            return nested as unknown as T
        }
        if ("items" in payload && Array.isArray(payload.items)) {
            return payload.items as unknown as T
        }
    }
    return res as unknown as T
}

export function toBackendEducationalStage(stage: string): EducationalStage {
    const s = String(stage || "").toLowerCase()
    if (s.includes("preschool") || s.includes("earlychildhood") || s.includes("jardin") || s.includes("transicion") || s.includes("infancia")) {
        return "EarlyChildhood"
    }
    if (s.includes("primary") || s.includes("primaria")) {
        return "Primary"
    }
    if (s.includes("secondary") || s.includes("secundaria")) {
        return "Secondary"
    }
    if (s.includes("middle") || s.includes("highschool") || s.includes("media") || s.includes("vocacional") || s.includes("bachillerato")) {
        return "HighSchool"
    }
    if (s.includes("higher") || s.includes("superior") || s.includes("tecnico") || s.includes("universitario")) {
        return "HigherEducation"
    }
    return "Other"
}

export function mapGradeLevelToAcademicGrade(gl: GradeLevelLike): AcademicGrade {
    const order = Number(gl.order) || 0
    let stage: EducationalStage = toBackendEducationalStage(gl.stage || "")
    if (!gl.stage) {
        const desc = (gl.description || "").toLowerCase()
        const name = (gl.name || "").toLowerCase()

        if (
            desc.includes("preescolar") ||
            desc.includes("transición") ||
            name.includes("preescolar") ||
            order === 0
        ) {
            stage = "EarlyChildhood"
        } else if (desc.includes("primaria") || (order >= 1 && order <= 5)) {
            stage = "Primary"
        } else if (desc.includes("secundaria") || (order >= 6 && order <= 9)) {
            stage = "Secondary"
        } else if (desc.includes("media") || desc.includes("vocacional") || order >= 10) {
            stage = "HighSchool"
        }
    }

    return {
        id: gl.id,
        name: gl.name,
        shortCode: gl.shortCode || "",
        stage,
        order,
        description: gl.description || null,
        isActive: gl.isActive !== false,
        coursesCount: gl.coursesCount ?? 0,
    }
}

/**
 * Hook para consultar los Grados Académicos del colegio
 */
export function useAcademicGrades(includeInactive = false, workspaceIdOverride?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    let urlWsId: string | undefined
    if (typeof window !== "undefined") {
        const match = window.location.pathname.match(/\/w\/([^/]+)/)
        if (match && match[1]) urlWsId = match[1]
    }
    const wsId = workspaceIdOverride ?? urlWsId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery<AcademicGrade[]>({
        queryKey: ["academic-grades", wsId, includeInactive],
        queryFn: async () => {
            if (!wsId) return []

            try {
                const res = await apiClient.get<UnknownRecord>("/academic-grades", {
                    params: { includeInactive: String(includeInactive) },
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const extracted = extractData<AcademicGrade[]>(res)
                if (Array.isArray(extracted)) {
                    return extracted
                        .map((g: any) => ({
                            id: g.id || g.publicId,
                            publicId: g.publicId || g.id,
                            name: g.name,
                            shortCode: g.shortCode || "",
                            stage: (g.stage as EducationalStage) || "Primary",
                            order: Number(g.order) || 0,
                            description: g.description || null,
                            isActive: g.isActive !== false,
                            coursesCount: g.activeCoursesCount ?? g.coursesCount ?? 0,
                        }))
                        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                }
            } catch (err) {
                console.error("Error fetching academic grades:", err)
            }

            return []
        },
        enabled: !!wsId,
    })
}

/**
 * Hook para crear un Grado Académico usando el endpoint canónico /academic-grades
 */
export function useCreateAcademicGrade() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: CreateAcademicGradePayload) => {
            const body = {
                name: payload.name.trim(),
                order: Math.max(0, Number(payload.order) || 0),
                shortCode: payload.shortCode ? payload.shortCode.trim() : null,
                stage: toBackendEducationalStage(payload.stage),
                description: payload.description ? payload.description.trim() : null,
            }

            const res = await apiClient.post<UnknownRecord>("/academic-grades", body, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            const raw = extractData<any>(res)
            return {
                id: raw.id || raw.publicId,
                name: raw.name,
                shortCode: raw.shortCode || "",
                stage: raw.stage,
                order: raw.order,
                description: raw.description || null,
                isActive: raw.isActive !== false,
                coursesCount: raw.activeCoursesCount ?? 0,
            } as AcademicGrade
        },
        onSuccess: (newGrade) => {
            if (newGrade?.id) {
                queryClient.setQueriesData<AcademicGrade[]>({ queryKey: ["academic-grades"] }, (old) => {
                    if (!old) return [newGrade]
                    const exists = old.some((g) => g.id === newGrade.id)
                    const next = exists ? old.map((g) => (g.id === newGrade.id ? newGrade : g)) : [...old, newGrade]
                    return next.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                })
            }
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            sileo.success({
                title: "Grado registrado",
                description: `El grado "${newGrade?.name || "Nuevo grado"}" ha sido creado exitosamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "No fue posible crear el grado académico."

            sileo.error({
                title: "Error al crear grado",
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

export interface UpdateAcademicGradeParams {
    gradeId: string
    payload: UpdateAcademicGradePayload
}

/**
 * Hook para actualizar un Grado Académico
 */
export function useUpdateAcademicGrade() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ gradeId, payload }: UpdateAcademicGradeParams) => {
            const body = {
                name: payload.name.trim(),
                order: Math.max(0, Number(payload.order) || 0),
                shortCode: payload.shortCode ? payload.shortCode.trim() : null,
                stage: toBackendEducationalStage(payload.stage),
                description: payload.description ? payload.description.trim() : null,
                isActive: payload.isActive,
            }

            const res = await apiClient.put<UnknownRecord>(`/academic-grades/${gradeId}`, body, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            const raw = extractData<any>(res)
            return {
                id: raw?.id || gradeId,
                name: raw?.name || payload.name,
                shortCode: raw?.shortCode ?? payload.shortCode ?? "",
                stage: raw?.stage ?? payload.stage,
                order: raw?.order ?? payload.order,
                description: raw?.description ?? payload.description ?? null,
                isActive: raw?.isActive ?? payload.isActive ?? true,
                coursesCount: raw?.activeCoursesCount ?? 0,
            } as AcademicGrade
        },
        onSuccess: (updatedGrade) => {
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            sileo.success({
                title: "Grado actualizado",
                description: `El grado "${updatedGrade?.name || "Grado"}" ha sido actualizado correctamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "No fue posible actualizar el grado académico."

            sileo.error({
                title: "Error al actualizar grado",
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

export interface DeleteAcademicGradeOptions {
    gradeId: string
    permanent?: boolean
}

/**
 * Hook para eliminar o desactivar un Grado Académico
 * DELETE /api/v1/academic-grades/{gradeId}?permanent=false|true
 * - permanent: false (por defecto) -> Desactivación / Soft Delete (recomendado)
 * - permanent: true -> Eliminación física definitiva (409 Conflict si tiene estudiantes matriculados)
 */
export function useDeleteAcademicGrade() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (arg: string | DeleteAcademicGradeOptions) => {
            const gradeId = typeof arg === "string" ? arg : arg.gradeId
            const permanent = typeof arg === "string" ? false : Boolean(arg.permanent)

            await apiClient.delete<void>(`/academic-grades/${gradeId}`, {
                workspaceId: wsId,
                params: { permanent },
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })

            return { id: gradeId, permanent }
        },
        onSuccess: (result) => {
            const { id: gradeId, permanent } = result

            // Actualizar inmediatamente en la caché de curriculum
            queryClient.setQueryData<CurriculumResponse>(["curriculum", wsId], (old) => {
                if (!old) return old
                if (permanent) {
                    return {
                        ...old,
                        gradeLevels: (old.gradeLevels || []).filter((g: GradeLevel) => g.id !== gradeId),
                    }
                }
                return {
                    ...old,
                    gradeLevels: (old.gradeLevels || []).map((g: GradeLevel) =>
                        g.id === gradeId ? { ...g, isActive: false } : g
                    ),
                }
            })

            // Actualizar en la caché de academic-grades
            queryClient.setQueriesData<AcademicGrade[]>({ queryKey: ["academic-grades"] }, (old) => {
                if (!old) return []
                if (permanent) {
                    return old.filter((g) => g.id !== gradeId)
                }
                return old.map((g) => (g.id === gradeId ? { ...g, isActive: false } : g))
            })

            // Invalidar queries para refresco desde el backend (Redis cache fue invalidada en backend)
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })

            sileo.success({
                title: permanent ? "Grado eliminado" : "Grado desactivado",
                description: permanent
                    ? "El grado académico ha sido eliminado de la base de datos."
                    : "El grado académico ha sido desactivado del sistema escolar.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible procesar la eliminación del grado académico."

            sileo.error({
                title: "Error al eliminar grado",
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
 * Hook para listar Cursos / Grupos por Año lectivo
 */
export function useCourseGroups(academicYear?: number, academicYearId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<CourseGroup[]>({
        queryKey: ["course-groups", wsId, academicYear, academicYearId],
        queryFn: async () => {
            if (!wsId) return []
            try {
                const res = await apiClient.get<UnknownRecord>("/course-groups", {
                    params: academicYearId
                        ? { academicYearId }
                        : academicYear
                          ? { academicYear: String(academicYear) }
                          : undefined,
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })
                const list = extractData<CourseGroup[]>(res)
                return Array.isArray(list) ? list : []
            } catch {
                return []
            }
        },
        enabled: !!wsId,
    })
}

/**
 * Hook para crear un Curso / Grupo en un Grado
 */
export function useCreateCourseGroup() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: CreateCourseGroupPayload) => {
            const res = await apiClient.post<UnknownRecord>("/course-groups", payload, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            return extractData<CourseGroup>(res)
        },
        onSuccess: (newCourse) => {
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            sileo.success({
                title: "Curso creado",
                description: `El grupo "${newCourse?.name || "Nuevo Curso"}" ha sido creado con éxito.`,
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error al crear curso",
                description: err?.message || "No fue posible registrar el curso o grupo.",
            })
        },
    })
}

export interface UpdateCourseGroupParams {
    courseId: string
    payload: UpdateCourseGroupPayload
}

/**
 * Hook para editar un Curso / Grupo
 * PUT /api/v1/course-groups/{courseId}
 */
export function useUpdateCourseGroup() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ courseId, payload }: UpdateCourseGroupParams) => {
            const body = {
                name: payload.name.trim(),
                shortCode: payload.shortCode ? payload.shortCode.trim() : null,
                shift: payload.shift ? payload.shift.trim() : null,
                classroom: payload.classroom ? payload.classroom.trim() : null,
                directorTeacherId: payload.directorTeacherId && payload.directorTeacherId !== "none"
                    ? payload.directorTeacherId
                    : null,
                capacity: toCourseCapacity(payload.capacity),
                isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : true,
            }

            const res = await apiClient.put<UnknownRecord>(`/course-groups/${courseId}`, body, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            return extractData<CourseGroup>(res)
        },
        onSuccess: (updatedCourse) => {
            // Si cambió el nombre del curso, también cambió el de sus clases.
            queryClient.invalidateQueries({ queryKey: queryKeys.classes.all() })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })

            sileo.success({
                title: "Grupo actualizado",
                description: `El grupo "${updatedCourse?.name || "Grupo"}" ha sido actualizado con éxito.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible actualizar el grupo escolar."

            sileo.error({
                title: "Error al actualizar grupo",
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

export interface DeleteCourseGroupOptions {
    courseId: string
    permanent?: boolean
}

/**
 * Hook para eliminar o desactivar un Curso / Grupo
 * DELETE /api/v1/course-groups/{courseId}?permanent=false|true
 * - permanent: false (por defecto) -> Desactivación / Soft Delete: isActive = false
 * - permanent: true -> Eliminación física definitiva (409 Conflict si tiene estudiantes matriculados)
 */
export function useDeleteCourseGroup() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (arg: string | DeleteCourseGroupOptions) => {
            const courseId = typeof arg === "string" ? arg : arg.courseId
            const permanent = typeof arg === "string" ? false : Boolean(arg.permanent)

            await apiClient.delete<void>(`/course-groups/${courseId}`, {
                workspaceId: wsId,
                params: { permanent },
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })

            return { id: courseId, permanent }
        },
        onSuccess: (result) => {
            const { id: courseId, permanent } = result

            queryClient.setQueriesData<CourseGroup[]>({ queryKey: ["course-groups"] }, (old) => {
                if (!old) return []
                if (permanent) {
                    return old.filter((c) => c.id !== courseId)
                }
                return old.map((c) => (c.id === courseId ? { ...c, isActive: false } : c))
            })

            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })

            sileo.success({
                title: permanent ? "Grupo eliminado definitivamente" : "Grupo desactivado",
                description: permanent
                    ? "El grupo escolar ha sido eliminado de la base de datos."
                    : "El grupo escolar ha sido desactivado.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.data?.detail ||
                err?.data?.message ||
                err?.detail ||
                err?.message ||
                "No fue posible procesar la eliminación del grupo escolar."

            sileo.error({
                title: "Error al eliminar grupo",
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
 * Hook para consultar el Directorio Central de Estudiantes con soporte de paginación
 */
export function useStudentsDirectory(
    search?: string,
    activeOnly: boolean = true,
    page: number = 1,
    pageSize: number = 10,
    academicYear?: number,
    sortBy?: "code" | "name" | "createdAt" | string,
    sortDirection?: "asc" | "desc",
    status?: string,
    courseGroupId?: string,
    gradeId?: string,
    onlyEnrolledInYear?: boolean,
    academicYearId?: string
) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<PagedResult<StudentDirectoryItem>>({
        queryKey: [
            "students-directory",
            wsId,
            search,
            activeOnly,
            page,
            pageSize,
            academicYear,
            sortBy,
            sortDirection,
            status,
            courseGroupId,
            gradeId,
            onlyEnrolledInYear,
            academicYearId,
        ],
        queryFn: async () => {
            const emptyResult: PagedResult<StudentDirectoryItem> = {
                items: [],
                pageNumber: page || 1,
                pageSize: pageSize || 10,
                totalCount: 0,
                totalPages: 0,
                hasPreviousPage: false,
                hasNextPage: false,
                nextStudentCode: undefined,
            }

            if (!wsId) return emptyResult
            try {
                const params: Record<string, string> = {
                    page: String(page || 1),
                    pageNumber: String(page || 1),
                    pageSize: String(pageSize || 10),
                }
                if (academicYearId) {
                    params.academicYearId = academicYearId
                } else if (academicYear) {
                    params.academicYear = String(academicYear)
                }
                if (typeof activeOnly === "boolean") {
                    params.activeOnly = String(activeOnly)
                }
                if (search && search.trim()) {
                    params.search = search.trim()
                }
                if (sortBy) {
                    params.sortBy = sortBy
                }
                if (sortDirection) {
                    params.sortDirection = sortDirection
                }
                if (status && status !== "all" && status.toLowerCase() !== "active") {
                    params.status = status
                }
                if (courseGroupId) {
                    params.courseGroupId = courseGroupId
                }
                if (gradeId) {
                    params.gradeId = gradeId
                }
                if (typeof onlyEnrolledInYear === "boolean") {
                    params.onlyEnrolledInYear = String(onlyEnrolledInYear)
                }

                const res = await apiClient.get<UnknownRecord>("/students", {
                    params,
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId,
                    },
                })

                const data = (res?.data ?? res) as UnknownRecord

                if (data && typeof data === "object" && "items" in data && Array.isArray(data.items)) {
                    const totalCount = typeof data.totalCount === "number" ? data.totalCount : data.items.length
                    const effPageSize = typeof data.pageSize === "number" && data.pageSize > 0 ? data.pageSize : (pageSize || 10)
                    const totalPages = typeof data.totalPages === "number"
                        ? data.totalPages
                        : (effPageSize > 0 ? Math.ceil(totalCount / effPageSize) : 1)
                    const currPage = typeof data.pageNumber === "number" ? data.pageNumber : (page || 1)

                    return {
                        items: data.items,
                        pageNumber: currPage,
                        pageSize: effPageSize,
                        totalCount,
                        totalPages,
                        hasPreviousPage: typeof data.hasPreviousPage === "boolean" ? data.hasPreviousPage : currPage > 1,
                        hasNextPage: typeof data.hasNextPage === "boolean" ? data.hasNextPage : currPage < totalPages,
                        nextStudentCode: data.nextStudentCode as string | undefined,
                    }
                }

                const list = extractData<StudentDirectoryItem[]>(res)
                const items = Array.isArray(list) ? list : []
                const totalCount = items.length
                const totalPages = Math.ceil(totalCount / (pageSize || 10)) || 1
                return {
                    items,
                    pageNumber: page || 1,
                    pageSize: pageSize || 10,
                    totalCount,
                    totalPages,
                    hasPreviousPage: (page || 1) > 1,
                    hasNextPage: (page || 1) < totalPages,
                    nextStudentCode: (data?.nextStudentCode as string | undefined),
                }
            } catch {
                return emptyResult
            }
        },
        enabled: !!wsId,
    })
}

/**
 * Hook para registrar un Estudiante en el Directorio Institucional
 */
export function useRegisterStudent() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (payload: RegisterStudentPayload) => {
            const res = await apiClient.post<UnknownRecord>("/students", payload, {
                workspaceId: wsId,
                headers: {
                    "X-Workspace-Id": wsId || "",
                },
            })
            return extractData<StudentDirectoryItem>(res)
        },
        onSuccess: (student) => {
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            sileo.success({
                title: "Estudiante registrado",
                description: `${student?.fullName || student?.firstName || "El estudiante"} fue agregado al directorio institucional.`,
            })
        },
        onError: (err: ApiErrorLike) => {
            const isConflict =
                err?.status === 409 ||
                err?.statusCode === 409 ||
                err?.response?.status === 409 ||
                err?.data?.status === 409 ||
                err?.detail?.includes("already exists") ||
                err?.data?.detail?.includes("already exists") ||
                err?.message?.includes("already exists") ||
                err?.message?.includes("Conflict")
            sileo.error({
                title: isConflict ? "Conflicto de código" : "Error al registrar estudiante",
                description: isConflict
                    ? "Este código ya está en uso por otro estudiante en este espacio de trabajo."
                    : (err?.data?.detail || err?.message || "No fue posible registrar el estudiante."),
            })
        },
    })
}

/**
 * Hook para matricular estudiantes por lote en un Curso / Grupo
 */
export function useEnrollStudentsBatch() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({
            courseId,
            payload,
        }: {
            courseId: string
            payload: EnrollBatchPayload
        }) => {
            const res = await apiClient.post<UnknownRecord>(
                `/course-groups/${courseId}/enroll-batch`,
                payload,
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<unknown>(res)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            sileo.success({
                title: "Matrícula procesada",
                description: "Los estudiantes seleccionados han sido matriculados en el grupo escolar exitosamente.",
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error en matrícula",
                description: err?.message || "No fue posible matricular los estudiantes en el grupo.",
            })
        },
    })
}

/**
 * Hook para creación masiva (bulk) de Grados Académicos
 */
export function useBulkCreateAcademicGrades() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (grades: CreateAcademicGradePayload[]) => {
            const sanitizedGrades = grades.map((g) => ({
                name: g.name.trim(),
                order: Math.max(0, Number(g.order) || 0),
                shortCode: g.shortCode ? g.shortCode.trim() : null,
                stage: toBackendEducationalStage(g.stage),
                description: g.description ? g.description.trim() : null,
            }))

            const res = await apiClient.post<UnknownRecord>(
                "/academic-grades/bulk",
                { grades: sanitizedGrades },
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            const extracted = extractData<AcademicGrade[]>(res)
            return extracted || []
        },
        onSuccess: (createdList) => {
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            const count = Array.isArray(createdList) ? createdList.length : "Varios"
            sileo.success({
                title: "Grados creados en lote",
                description: `Se han registrado exitosamente ${count} grados académicos en la institución.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        },
        onError: (err: ApiErrorLike) => {
            const errorMessage =
                err?.response?.data?.detail ||
                err?.response?.data?.message ||
                err?.message ||
                "No fue posible registrar los grados académicos en lote."

            sileo.error({
                title: "Error en creación masiva de grados",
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
 * Hook para creación masiva (bulk) de Cursos General (Multi-Grado)
 */
export function useBulkCreateCourseGroups() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({
            academicYear,
            academicYearPublicId,
            courses,
        }: {
            academicYear: number
            academicYearPublicId?: string
            courses: CreateCourseGroupPayload[]
        }) => {
            const res = await apiClient.post<UnknownRecord>(
                "/course-groups/bulk",
                { academicYear, academicYearPublicId, courses },
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<CourseGroup[]>(res)
        },
        onSuccess: (createdList) => {
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            const count = Array.isArray(createdList) ? createdList.length : "Varios"
            sileo.success({
                title: "Cursos creados en lote",
                description: `Se han creado exitosamente ${count} cursos/grupos para el año lectivo.`,
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error en creación masiva de cursos",
                description: err?.message || "No fue posible crear los cursos en lote.",
            })
        },
    })
}

/**
 * Hook para creación masiva (bulk) de Cursos dentro de un Grado Específico
 */
export function useBulkCreateGradeCourses() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({
            gradeId,
            academicYear,
            courses,
        }: {
            gradeId: string
            academicYear: number
            courses: {
                name: string
                shortCode?: string
                shift?: string
                classroom?: string
                capacity?: number
            }[]
        }) => {
            const res = await apiClient.post<UnknownRecord>(
                `/academic-grades/${gradeId}/courses/bulk`,
                { academicYear, courses },
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<CourseGroup[]>(res)
        },
        onSuccess: (createdList) => {
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            const count = Array.isArray(createdList) ? createdList.length : "Varios"
            sileo.success({
                title: "Grupos creados en el grado",
                description: `Se registraron ${count} nuevos grupos para este grado escolar.`,
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error en creación masiva",
                description: err?.message || "No fue posible registrar los cursos del grado.",
            })
        },
    })
}

/**
 * Hook para obtener el detalle de un Curso / Grupo por ID
 */
export function useCourseGroupDetail(courseId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<CourseGroup>({
        queryKey: ["course-group-detail", wsId, courseId],
        queryFn: async () => {
            if (!wsId || !courseId) return null as unknown as CourseGroup
            try {
                const res = await apiClient.get<UnknownRecord>(`/course-groups/${courseId}`, {
                    workspaceId: wsId,
                    headers: { "X-Workspace-Id": wsId },
                })
                return extractData<CourseGroup>(res)
            } catch {
                return null as unknown as CourseGroup
            }
        },
        enabled: !!wsId && !!courseId,
    })
}

/**
 * Hook para listar estudiantes matriculados en un Curso / Grupo
 */
export function useCourseGroupStudents(courseId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useQuery<StudentDirectoryItem[]>({
        queryKey: ["course-group-students", wsId, courseId],
        queryFn: async () => {
            if (!wsId || !courseId) return []
            try {
                const res = await apiClient.get<UnknownRecord>(`/course-groups/${courseId}/students`, {
                    workspaceId: wsId,
                    headers: { "X-Workspace-Id": wsId },
                })
                const list = extractData<StudentDirectoryItem[]>(res)
                return Array.isArray(list) ? list : []
            } catch {
                return []
            }
        },
        enabled: !!wsId && !!courseId,
    })
}

export interface EnrollStudentInAcademicYearParams {
    studentId: string
    payload: EnrollStudentInAcademicYearPayload
}

/**
 * Hook para matricular individualmente un estudiante en un grupo escolar de un año lectivo
 */
export function useEnrollStudentInAcademicYear() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ studentId, payload }: EnrollStudentInAcademicYearParams) => {
            const res = await apiClient.post<UnknownRecord>(
                ENDPOINTS.students.enrollAcademicYear(studentId),
                payload,
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<StudentAcademicPlacementResponse>(res)
        },
        onSuccess: (placement, variables) => {
            const courseId = placement?.courseGroupPublicId || variables.payload.courseGroupPublicId
            const courseName = placement?.courseGroupName
            const gradeName = placement?.academicGradeName

            queryClient.setQueriesData<PagedResult<StudentDirectoryItem>>(
                { queryKey: ["students-directory"] },
                (old) => {
                    if (!old || !Array.isArray(old.items)) return old
                    return {
                        ...old,
                        items: old.items.map((st) =>
                            st.id === variables.studentId
                                ? {
                                      ...st,
                                      currentCourseId: courseId,
                                      currentCourseName: courseName || st.currentCourseName,
                                      currentGradeName: gradeName || st.currentGradeName,
                                      academicGradeName: gradeName || st.academicGradeName,
                                  }
                                : st
                        ),
                    }
                }
            )

            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["student-placement", variables.studentId] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            sileo.success({
                title: "Estudiante matriculado",
                description: `${placement?.studentFullName || "El estudiante"} fue asignado exitosamente al grupo escolar ${placement?.courseGroupName || ""}.`.trim(),
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error al matricular estudiante",
                description: err?.data?.detail || err?.message || "No fue posible registrar la matrícula del estudiante en el curso.",
            })
        },
    })
}

/**
 * Hook para registrar el retiro formal de un estudiante de un año lectivo
 */
export function useWithdrawStudentFromAcademicYear() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({
            studentId,
            year = 2026,
            payload,
        }: {
            studentId: string
            year?: number
            payload: WithdrawStudentPayload
        }) => {
            const res = await apiClient.put<UnknownRecord>(
                `/students/${studentId}/academic-enrollment/${year}/withdraw`,
                payload,
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<unknown>(res)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            sileo.success({
                title: "Retiro registrado",
                description: "El estudiante ha sido retirado oficialmente del año lectivo.",
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error al registrar retiro",
                description: err?.data?.detail || err?.message || "No fue posible registrar el retiro del estudiante.",
            })
        },
    })
}

/**
 * Hook para trasladar un estudiante a otro curso / salón dentro del año lectivo
 */
export function useTransferStudentCourse() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({
            studentId,
            year = 2026,
            payload,
        }: {
            studentId: string
            year?: number
            payload: TransferStudentPayload
        }) => {
            const res = await apiClient.put<UnknownRecord>(
                `/students/${studentId}/academic-enrollment/${year}/transfer`,
                payload,
                {
                    workspaceId: wsId,
                    headers: {
                        "X-Workspace-Id": wsId || "",
                    },
                }
            )
            return extractData<unknown>(res)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory-paged"] })
            queryClient.invalidateQueries({ queryKey: ["course-groups"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-detail"] })
            queryClient.invalidateQueries({ queryKey: ["course-group-students"] })
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            sileo.success({
                title: "Traslado procesado",
                description: "El estudiante ha sido trasladado de grupo exitosamente.",
            })
        },
        onError: (err: ApiErrorLike) => {
            sileo.error({
                title: "Error al trasladar estudiante",
                description: err?.data?.detail || err?.message || "No fue posible trasladar al estudiante.",
            })
        },
    })
}
