"use client"

import { useCallback, useMemo } from "react"
import { useParams } from "next/navigation"
import { useQuery, useQueries, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { yearInPlanning } from "@/lib/academic/year-in-planning"
import { buildCreateYearBody } from "@/lib/academic/create-year-body"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAcademicYearStore } from "@/store/academic-year-store"
import type {
    AcademicYear,
    AcademicYearStatus,
    CalendarType,
    CreateAcademicYearPayload,
    PeriodPreset,
    SchoolYearTemporalityConfig,
    AcademicPeriodItem,
    PeriodStatus,
    AcademicCalendarTemplate,
    AcademicCalendarPeriodTemplateItem,
} from "@/types/academic-year"

export function calculateEstimatedWeeks(startStr?: string, endStr?: string): number {
    if (!startStr || !endStr) return 0
    const start = new Date(startStr)
    const end = new Date(endStr)
    const diffMs = end.getTime() - start.getTime()
    if (isNaN(diffMs) || diffMs <= 0) return 0
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    return Math.max(1, Math.round(diffDays / 7))
}

export function generateDefaultPeriods(
    year: number,
    calType: CalendarType,
    preset: PeriodPreset = "4_bimonthly"
): AcademicPeriodItem[] {
    const timestamp = Date.now()
    if (preset === "3_trimesters") {
        if (calType === "A") {
            return [
                {
                    id: `p1_${timestamp}_1`,
                    name: "Primer Trimestre",
                    periodNumber: 1,
                    weightPercentage: 33,
                    startDate: `${year}-01-26`,
                    endDate: `${year}-04-30`,
                    gradingDeadline: `${year}-05-08`,
                    status: "upcoming",
                },
                {
                    id: `p2_${timestamp}_2`,
                    name: "Segundo Trimestre",
                    periodNumber: 2,
                    weightPercentage: 33,
                    startDate: `${year}-05-04`,
                    endDate: `${year}-08-21`,
                    gradingDeadline: `${year}-08-28`,
                    status: "upcoming",
                },
                {
                    id: `p3_${timestamp}_3`,
                    name: "Tercer Trimestre",
                    periodNumber: 3,
                    weightPercentage: 34,
                    startDate: `${year}-08-24`,
                    endDate: `${year}-11-27`,
                    gradingDeadline: `${year}-12-04`,
                    status: "upcoming",
                },
            ]
        } else {
            return [
                {
                    id: `p1_${timestamp}_1`,
                    name: "Primer Trimestre",
                    periodNumber: 1,
                    weightPercentage: 33,
                    startDate: `${year}-08-17`,
                    endDate: `${year}-11-20`,
                    gradingDeadline: `${year}-11-27`,
                    status: "upcoming",
                },
                {
                    id: `p2_${timestamp}_2`,
                    name: "Segundo Trimestre",
                    periodNumber: 2,
                    weightPercentage: 33,
                    startDate: `${year}-11-23`,
                    endDate: `${year + 1}-03-05`,
                    gradingDeadline: `${year + 1}-03-12`,
                    status: "upcoming",
                },
                {
                    id: `p3_${timestamp}_3`,
                    name: "Tercer Trimestre",
                    periodNumber: 3,
                    weightPercentage: 34,
                    startDate: `${year + 1}-03-08`,
                    endDate: `${year + 1}-06-18`,
                    gradingDeadline: `${year + 1}-06-25`,
                    status: "upcoming",
                },
            ]
        }
    }

    if (preset === "2_semesters") {
        if (calType === "A") {
            return [
                {
                    id: `p1_${timestamp}_1`,
                    name: "Primer Semestre",
                    periodNumber: 1,
                    weightPercentage: 50,
                    startDate: `${year}-01-26`,
                    endDate: `${year}-06-19`,
                    gradingDeadline: `${year}-06-26`,
                    status: "upcoming",
                },
                {
                    id: `p2_${timestamp}_2`,
                    name: "Segundo Semestre",
                    periodNumber: 2,
                    weightPercentage: 50,
                    startDate: `${year}-07-07`,
                    endDate: `${year}-11-27`,
                    gradingDeadline: `${year}-12-04`,
                    status: "upcoming",
                },
            ]
        } else {
            return [
                {
                    id: `p1_${timestamp}_1`,
                    name: "Primer Semestre",
                    periodNumber: 1,
                    weightPercentage: 50,
                    startDate: `${year}-08-17`,
                    endDate: `${year + 1}-01-22`,
                    gradingDeadline: `${year + 1}-01-29`,
                    status: "upcoming",
                },
                {
                    id: `p2_${timestamp}_2`,
                    name: "Segundo Semestre",
                    periodNumber: 2,
                    weightPercentage: 50,
                    startDate: `${year + 1}-01-25`,
                    endDate: `${year + 1}-06-18`,
                    gradingDeadline: `${year + 1}-06-25`,
                    status: "upcoming",
                },
            ]
        }
    }

    // Default: 4 periodos bimestrales (25% cada uno)
    if (calType === "A") {
        return [
            {
                id: `p1_${timestamp}_1`,
                name: "Primer Periodo",
                periodNumber: 1,
                weightPercentage: 25,
                startDate: `${year}-01-26`,
                endDate: `${year}-04-10`,
                gradingDeadline: `${year}-04-17`,
                status: "upcoming",
            },
            {
                id: `p2_${timestamp}_2`,
                name: "Segundo Periodo",
                periodNumber: 2,
                weightPercentage: 25,
                startDate: `${year}-04-13`,
                endDate: `${year}-06-19`,
                gradingDeadline: `${year}-06-26`,
                status: "upcoming",
            },
            {
                id: `p3_${timestamp}_3`,
                name: "Tercer Periodo",
                periodNumber: 3,
                weightPercentage: 25,
                startDate: `${year}-07-07`,
                endDate: `${year}-09-18`,
                gradingDeadline: `${year}-09-25`,
                status: "upcoming",
            },
            {
                id: `p4_${timestamp}_4`,
                name: "Cuarto Periodo",
                periodNumber: 4,
                weightPercentage: 25,
                startDate: `${year}-09-21`,
                endDate: `${year}-11-27`,
                gradingDeadline: `${year}-12-04`,
                status: "upcoming",
            },
        ]
    } else {
        return [
            {
                id: `p1_${timestamp}_1`,
                name: "Primer Periodo",
                periodNumber: 1,
                weightPercentage: 25,
                startDate: `${year}-08-17`,
                endDate: `${year}-10-30`,
                gradingDeadline: `${year}-11-06`,
                status: "upcoming",
            },
            {
                id: `p2_${timestamp}_2`,
                name: "Segundo Periodo",
                periodNumber: 2,
                weightPercentage: 25,
                startDate: `${year}-11-03`,
                endDate: `${year + 1}-01-29`,
                gradingDeadline: `${year + 1}-02-05`,
                status: "upcoming",
            },
            {
                id: `p3_${timestamp}_3`,
                name: "Tercer Periodo",
                periodNumber: 3,
                weightPercentage: 25,
                startDate: `${year + 1}-02-02`,
                endDate: `${year + 1}-04-16`,
                gradingDeadline: `${year + 1}-04-23`,
                status: "upcoming",
            },
            {
                id: `p4_${timestamp}_4`,
                name: "Cuarto Periodo",
                periodNumber: 4,
                weightPercentage: 25,
                startDate: `${year + 1}-04-20`,
                endDate: `${year + 1}-06-18`,
                gradingDeadline: `${year + 1}-06-25`,
                status: "upcoming",
            },
        ]
    }
}

interface AcademicYearApiResponse {
    id: string
    name: string
    code?: string | null
    startDate: string
    endDate: string
    status: string
    description?: string | null
    isActive: boolean
    classesCount: number
    groupsCount: number
    studentsCount: number
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
    currentPeriod?: AcademicPeriodApiResponse | null
}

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

function mapApiToAcademicYear(
    api: AcademicYearApiResponse,
    wsId: string
): AcademicYear {
    const rawStatus = (api.status || "planning").toLowerCase()
    let statusLower: AcademicYearStatus = "planning"
    if (rawStatus === "active") statusLower = "active"
    else if (rawStatus === "closed") statusLower = "closed"
    else if (rawStatus === "archived") statusLower = "archived"

    const yearMatch = api.name.match(/\d{4}/)
    const yearNumber = yearMatch ? parseInt(yearMatch[0], 10) : parseInt((api.startDate || "").split("-")[0] || "2026", 10)

    let calType: CalendarType = "A"
    const startMonth = api.startDate ? api.startDate.split("-")[1] : undefined
    if (api.code === "B" || (startMonth && parseInt(startMonth, 10) >= 7)) {
        calType = "B"
    }

    const weeksCount = calculateEstimatedWeeks(api.startDate, api.endDate)

    // La configuración auxiliar (flags de edición, etc.) puede venir de localStorage,
    // pero los periodos y el periodo activo provienen EXCLUSIVAMENTE de la API.
    let temporalityConfig: SchoolYearTemporalityConfig | null = null
    if (typeof window !== "undefined") {
        const saved = localStorage.getItem(`lenio_temporality_${api.id}`)
        if (saved) {
            try {
                const parsed = JSON.parse(saved) as SchoolYearTemporalityConfig
                temporalityConfig = { ...parsed, periods: [] }
            } catch {}
        }
    }

    if (!temporalityConfig) {
        temporalityConfig = {
            academicYear: yearNumber,
            calendarType: calType,
            status: (statusLower === "active" ? "in_progress" : statusLower) as "in_progress" | "planning" | "closed",
            startDate: api.startDate,
            endDate: api.endDate,
            weeksCount,
            allowPostClosureEdits: false,
            autoCloseOnDeadline: true,
            notifyBeforeDeadline: true,
            periods: [],
        }
    } else {
        temporalityConfig.startDate = api.startDate
        temporalityConfig.endDate = api.endDate
        temporalityConfig.calendarType = calType
        temporalityConfig.weeksCount = weeksCount
    }

    let currentPeriod: AcademicPeriodItem | null = null

    // Periodo activo inicial: ÚNICAMENTE el que reporte la API con estado "open" (en curso).
    // Se refina con los periodos reales de cada año en useAcademicYears.
    if (api.currentPeriod) {
        const rawStatus = (api.currentPeriod.status !== undefined && api.currentPeriod.status !== null ? String(api.currentPeriod.status) : "").toLowerCase()
        const isOpen = rawStatus === "open" || rawStatus === "2"
        if (isOpen) {
            currentPeriod = {
                id: api.currentPeriod.id,
                name: api.currentPeriod.name,
                periodNumber: api.currentPeriod.periodNumber,
                weightPercentage: Number(api.currentPeriod.weightPercentage),
                startDate: api.currentPeriod.startDate,
                endDate: api.currentPeriod.endDate,
                gradingDeadline: api.currentPeriod.gradingDeadline || undefined,
                status: "open",
            }
        }
    }

    return {
        id: api.id,
        workspaceId: wsId,
        name: api.name,
        yearNumber,
        calendarType: calType,
        status: statusLower,
        isCurrentActive: api.isActive || statusLower === "active",
        startDate: api.startDate,
        endDate: api.endDate,
        description: api.description ?? null,
        weeksCount,
        createdAtUtc: api.createdAtUtc,
        temporality: temporalityConfig,
        classesCount: api.classesCount || 0,
        groupsCount: api.groupsCount || 0,
        studentsCount: api.studentsCount || 0,
        currentPeriod,
    }
}

export function useAcademicYears() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const isInstitutional = useIsInstitutionalWorkspace()
    const routeParams = useParams()
    const routeNanoId = typeof routeParams?.nanoId === "string" ? routeParams.nanoId : ""
    const wsId = routeNanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || ""
    const queryClient = useQueryClient()

    const queryKey = useMemo(() => ["academic-years", wsId], [wsId])

    const { data: rawApiItems, isLoading, refetch } = useQuery({
        queryKey,
        queryFn: async () => {
            if (!wsId) return []
            const res = await apiClient.get<AcademicYearApiResponse[]>(
                ENDPOINTS.academicYears.list,
                { params: { includeArchived: true } }
            )
            const items = extractData<AcademicYearApiResponse[]>(res)
            return Array.isArray(items) ? items : []
        },
        enabled: !!wsId,
        staleTime: 1000 * 60 * 2,
    })

    const baseYears: AcademicYear[] = useMemo(() => {
        if (!rawApiItems || rawApiItems.length === 0) return []
        return rawApiItems.map((item) => mapApiToAcademicYear(item, wsId))
    }, [rawApiItems, wsId])

    const { selectedYearId, setSelectedYearId } = useAcademicYearStore()

    // Periodos reales de TODOS los años (reactivo). Comparte la key con useAcademicYearPeriods,
    // por lo que no requiere visitar ninguna pantalla para poblar la caché.
    const { periodsByYear, isPeriodsLoading } = useQueries({
        queries: baseYears.map((y) => ({
            queryKey: ["academic-year-periods", y.id],
            queryFn: async () => {
                const res = await apiClient.get<AcademicPeriodApiResponse[]>(
                    ENDPOINTS.academicYears.periods(y.id)
                )
                const items = extractData<AcademicPeriodApiResponse[]>(res)
                return Array.isArray(items) ? items : []
            },
            staleTime: 1000 * 60 * 2,
        })),
        combine: (results) => {
            const map: Record<string, AcademicPeriodApiResponse[] | undefined> = {}
            results.forEach((r, idx) => {
                const id = baseYears[idx]?.id
                if (id) map[id] = r.data
            })
            return {
                periodsByYear: map,
                isPeriodsLoading: results.some((r) => r.isLoading),
            }
        },
    })

    // Enriquecer los años con los periodos reales de la API
    const years: AcademicYear[] = useMemo(() => {
        return baseYears.map((y) => {
            const rawPeriods = periodsByYear[y.id]
            if (!rawPeriods || rawPeriods.length === 0) return y

            const periodsForYear: AcademicPeriodItem[] = rawPeriods.map((p) => {
                const rawStatus = (p.status !== undefined && p.status !== null ? String(p.status) : "upcoming").toLowerCase()
                let status: PeriodStatus = "upcoming"
                if (rawStatus === "open" || rawStatus === "2") status = "open"
                else if (rawStatus === "closed" || rawStatus === "3") status = "closed"
                return {
                    id: p.id,
                    name: p.name,
                    periodNumber: p.periodNumber,
                    weightPercentage: Number(p.weightPercentage),
                    startDate: p.startDate,
                    endDate: p.endDate,
                    gradingDeadline: p.gradingDeadline || undefined,
                    status,
                }
            })

            return {
                ...y,
                currentPeriod: periodsForYear.find((p) => p.status === "open") ?? null,
                temporality: {
                    ...y.temporality,
                    periods: periodsForYear,
                },
            }
        })
    }, [baseYears, periodsByYear])

    const activeYear = useMemo(() => {
        return years.find((y) => y.isCurrentActive) ?? null
    }, [years])

    const selectedYear = useMemo(() => {
        if (selectedYearId) {
            const found = years.find((y) => y.id === selectedYearId || y.name === selectedYearId)
            if (found) return found
        }
        // Un colegio organiza su año antes de iniciarlo: mientras no haya uno activo, trabaja en el que está en planeación.
        return activeYear ?? (isInstitutional ? yearInPlanning(years) : null)
    }, [selectedYearId, years, activeYear, isInstitutional])

    const selectedYearNumber = selectedYear?.yearNumber ?? null
    const hasActiveYear = Boolean(activeYear?.isCurrentActive)
    const hasAcademicYear = Boolean((hasActiveYear || isInstitutional) && selectedYear)

    const getYearById = useCallback(
        (id: string): AcademicYear | undefined => {
            return years.find((y) => y.id === id)
        },
        [years]
    )

    const createMutation = useMutation({
        mutationFn: async (payload: CreateAcademicYearPayload) => {
            const res = await apiClient.post<AcademicYearApiResponse>(
                ENDPOINTS.academicYears.create,
                buildCreateYearBody(payload)
            )
            const created = extractData<AcademicYearApiResponse>(res)

            // Paso 2: Si el usuario configuró explícitamente los periodos (o eligió la plantilla con fechas personalizadas)
            if (created?.id && payload.periods && payload.periods.length > 0) {
                try {
                    await apiClient.put(
                        ENDPOINTS.academicYears.periods(created.id),
                        {
                            periods: payload.periods.map((item, idx) => ({
                                name: item.name.trim(),
                                periodNumber: item.periodNumber || (idx + 1),
                                weightPercentage: Number(item.weightPercentage),
                                startDate: item.startDate,
                                endDate: item.endDate,
                                gradingDeadline: item.gradingDeadline?.trim() ? item.gradingDeadline.trim() : null,
                                status: 1, // status: upcoming (ninguno activo automáticamente)
                            })),
                        }
                    )
                } catch (saveErr) {
                    console.warn(
                        `No se pudieron guardar los periodos configurados para el año ${created.id}:`,
                        saveErr
                    )
                }
            } else if (created?.id && payload.periodSetupType === "institutional_template") {
                try {
                    await apiClient.post(
                        ENDPOINTS.academicYears.applyTemplate(created.id),
                        {}
                    )
                } catch (applyErr) {
                    console.warn(
                        `No se pudo aplicar automáticamente la plantilla de periodos al año ${created.id}:`,
                        applyErr
                    )
                }
            }

            return created
        },
        onSuccess: (created) => {
            if (created?.id) {
                queryClient.invalidateQueries({ queryKey: ["academic-year-periods", created.id] })
                // Crear un año crea su carpeta en el repositorio.
                queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
                queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
                queryClient.setQueryData<AcademicYearApiResponse[]>(queryKey, (old = []) => {
                    const filtered = old.filter((item) => item.id !== created.id)
                    if (created.isActive) {
                        return [
                            created,
                            ...filtered.map((item) => ({
                                ...item,
                                isActive: false,
                                status: item.status.toLowerCase() === "active" ? "Closed" : item.status,
                            })),
                        ]
                    }
                    return [created, ...filtered]
                })
            }
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["workspace"] })
            // Eliminar un año borra sus carpetas del repositorio.
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
        },
    })

    const setActiveMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await apiClient.post<AcademicYearApiResponse>(ENDPOINTS.academicYears.activate(id))
            return extractData<AcademicYearApiResponse>(res)
        },
        onSuccess: (updated, targetId) => {
            queryClient.setQueryData<AcademicYearApiResponse[]>(queryKey, (old = []) => {
                return old.map((item) => {
                    if (item.id === targetId || item.id === updated?.id) {
                        return { ...item, isActive: true, status: "Active" }
                    }
                    if (item.isActive || item.status.toLowerCase() === "active") {
                        return { ...item, isActive: false, status: "Closed" }
                    }
                    return item
                })
            })
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["workspace"] })
        },
    })

    const updateMutation = useMutation({
        mutationFn: async ({ id, updates }: { id: string; updates: Partial<AcademicYear> & { description?: string | null } }) => {
            const current = years.find((y) => y.id === id)
            if (updates.name !== undefined || updates.startDate !== undefined || updates.endDate !== undefined || updates.calendarType !== undefined || updates.description !== undefined) {
                const name = (updates.name ?? current?.name ?? "").trim()
                const startDate = updates.startDate ?? current?.startDate
                const endDate = updates.endDate ?? current?.endDate
                const code = updates.calendarType ?? current?.calendarType ?? "A"
                const description = updates.description !== undefined ? updates.description : (current?.description ?? null)
                if (name && startDate && endDate) {
                    await apiClient.put(ENDPOINTS.academicYears.byId(id), {
                        name,
                        startDate,
                        endDate,
                        code,
                        description,
                    })
                }
            }
            if (updates.status) {
                const statusMap: Record<string, string> = {
                    planning: "Planning",
                    active: "Active",
                    closed: "Closed",
                    archived: "Archived",
                }
                await apiClient.patch(ENDPOINTS.academicYears.status(id), {
                    status: statusMap[updates.status] ?? "Planning",
                })
            }
        },
        onSuccess: (_data, variables) => {
            if (variables?.updates) {
                queryClient.setQueryData<AcademicYearApiResponse[]>(queryKey, (old = []) => {
                    const statusMap: Record<string, string> = {
                        planning: "Planning",
                        active: "Active",
                        closed: "Closed",
                        archived: "Archived",
                    }
                    return old.map((item) => {
                        if (item.id === variables.id) {
                            return {
                                ...item,
                                ...(variables.updates.name ? { name: variables.updates.name } : {}),
                                ...(variables.updates.startDate ? { startDate: variables.updates.startDate } : {}),
                                ...(variables.updates.endDate ? { endDate: variables.updates.endDate } : {}),
                                ...(variables.updates.calendarType ? { code: variables.updates.calendarType } : {}),
                                ...(variables.updates.description !== undefined ? { description: variables.updates.description } : {}),
                                ...(variables.updates.status ? {
                                    status: statusMap[variables.updates.status] ?? variables.updates.status,
                                    ...(variables.updates.status === "closed" || variables.updates.status === "archived" || variables.updates.status === "planning" ? { isActive: false } : {}),
                                } : {}),
                            }
                        }
                        return item
                    })
                })
            }
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["workspace"] })
        },
    })

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(ENDPOINTS.academicYears.delete(id))
            if (typeof window !== "undefined") {
                localStorage.removeItem(`lenio_temporality_${id}`)
            }
            return id
        },
        onSuccess: (deletedId) => {
            queryClient.setQueryData<AcademicYearApiResponse[]>(queryKey, (old = []) => {
                return old.filter((item) => item.id !== deletedId)
            })
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["workspace"] })
        },
    })

    const createYear = useCallback(
        async (payload: CreateAcademicYearPayload): Promise<AcademicYear> => {
            const createdApi = await createMutation.mutateAsync(payload)
            const mapped = mapApiToAcademicYear(createdApi, wsId)
            queryClient.setQueryData<AcademicYearApiResponse[]>(queryKey, (old = []) => {
                const filtered = old.filter((x) => x.id !== createdApi.id)
                if (createdApi.isActive) {
                    return [
                        createdApi,
                        ...filtered.map((item) => ({
                            ...item,
                            isActive: false,
                            status: item.status.toLowerCase() === "active" ? "Closed" : item.status,
                        })),
                    ]
                }
                return [createdApi, ...filtered]
            })
            return mapped
        },
        [createMutation, wsId, queryClient, queryKey]
    )

    const setActiveYear = useCallback(
        async (id: string) => {
            return await setActiveMutation.mutateAsync(id)
        },
        [setActiveMutation]
    )

    const updateYear = useCallback(
        async (id: string, updates: Partial<AcademicYear>) => {
            return await updateMutation.mutateAsync({ id, updates })
        },
        [updateMutation]
    )

    const updateTemporality = useCallback(
        async (id: string, config: SchoolYearTemporalityConfig) => {
            if (typeof window !== "undefined") {
                localStorage.setItem(`lenio_temporality_${id}`, JSON.stringify(config))
            }
            return await updateMutation.mutateAsync({
                id,
                updates: {
                    startDate: config.startDate,
                    endDate: config.endDate,
                    calendarType: config.calendarType,
                },
            })
        },
        [updateMutation]
    )

    const deleteYear = useCallback(
        async (id: string): Promise<boolean> => {
            await deleteMutation.mutateAsync(id)
            return true
        },
        [deleteMutation]
    )

    return {
        years,
        activeYear,
        selectedYear,
        selectedYearId: selectedYear?.id ?? null,
        selectedYearNumber,
        currentPeriod: selectedYear?.currentPeriod ?? null,
        hasAcademicYear,
        hasActiveYear,
        hasAcademicYears: years.length > 0,
        canPerformAcademicActions: hasAcademicYear,
        isLoading,
        isPeriodsLoading,
        getYearById,
        setSelectedYearId,
        createYear,
        updateYear,
        setActiveYear,
        updateTemporality,
        deleteYear,
        refetch,
    }
}

export interface AcademicPeriodApiResponse {
    id: string
    academicYearId: string
    name: string
    periodNumber: number
    weightPercentage: number
    startDate: string
    endDate: string
    gradingDeadline?: string | null
    status: string
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
}

export function useAcademicYearPeriods(yearId: string | undefined | null) {
    const queryClient = useQueryClient()
    const queryKey = useMemo(() => ["academic-year-periods", yearId], [yearId])

    const { data: rawItems, isLoading, refetch } = useQuery({
        queryKey,
        queryFn: async () => {
            if (!yearId) return []
            try {
                const res = await apiClient.get<AcademicPeriodApiResponse[]>(
                    ENDPOINTS.academicYears.periods(yearId)
                )
                const items = extractData<AcademicPeriodApiResponse[]>(res)
                return Array.isArray(items) ? items : []
            } catch {
                return []
            }
        },
        enabled: !!yearId,
        staleTime: 1000 * 60 * 2,
    })

    const periods: AcademicPeriodItem[] = useMemo(() => {
        if (!rawItems || rawItems.length === 0) return []
        return rawItems.map((p) => {
            const rawStatus = (p.status !== undefined && p.status !== null ? String(p.status) : "upcoming").toLowerCase()
            let status: PeriodStatus = "upcoming"
            if (rawStatus === "open" || rawStatus === "2") status = "open"
            else if (rawStatus === "closed" || rawStatus === "3") status = "closed"

            return {
                id: p.id,
                name: p.name,
                periodNumber: p.periodNumber,
                weightPercentage: Number(p.weightPercentage),
                startDate: p.startDate,
                endDate: p.endDate,
                gradingDeadline: p.gradingDeadline || undefined,
                status,
            }
        })
    }, [rawItems])

    const savePeriodsMutation = useMutation({
        mutationFn: async (items: AcademicPeriodItem[]) => {
            if (!yearId) return []

            const invalidPeriod = items.find((p) => !p.weightPercentage || Number(p.weightPercentage) <= 0)
            if (invalidPeriod) {
                throw new Error(`La ponderación del ${invalidPeriod.name || "periodo"} debe ser mayor a 0%.`)
            }

            const body = {
                periods: items.map((item, idx) => ({
                    name: item.name.trim(),
                    periodNumber: item.periodNumber || (idx + 1),
                    weightPercentage: Number(item.weightPercentage),
                    startDate: item.startDate,
                    endDate: item.endDate,
                    gradingDeadline: item.gradingDeadline?.trim() ? item.gradingDeadline.trim() : null,
                    status: item.status === "open" ? 2 : item.status === "closed" ? 3 : 1,
                })),
            }
            const res = await apiClient.put<AcademicPeriodApiResponse[]>(
                ENDPOINTS.academicYears.periods(yearId),
                body
            )
            return extractData<AcademicPeriodApiResponse[]>(res)
        },
        onSuccess: (updated) => {
            if (Array.isArray(updated)) {
                queryClient.setQueryData(queryKey, updated)
            }
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["academic-years"] })
        },
    })


    const applyTemplateMutation = useMutation({
        mutationFn: async (templateId?: string | void) => {
            if (!yearId) return []
            const res = await apiClient.post<AcademicPeriodApiResponse[]>(
                ENDPOINTS.academicYears.applyTemplate(yearId),
                { templateId: templateId || null }
            )
            return extractData<AcademicPeriodApiResponse[]>(res)
        },
        onSuccess: (updated) => {
            if (Array.isArray(updated)) {
                queryClient.setQueryData(queryKey, updated)
            }
            queryClient.invalidateQueries({ queryKey })
            queryClient.invalidateQueries({ queryKey: ["academic-years"] })
        },
    })

    return {
        periods,
        isLoading,
        applyTemplate: applyTemplateMutation.mutateAsync,
        isApplyingTemplate: applyTemplateMutation.isPending,
        isSaving: savePeriodsMutation.isPending,
        savePeriods: savePeriodsMutation.mutateAsync,
        refetch,
    }
}


export function useActiveAcademicYear() {
    return useAcademicYears()
}

export function useWorkspaceCalendarTemplate() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || activeWorkspace?.id || ""

    const queryKey = useMemo(() => ["workspace-calendar-template", wsId], [wsId])

    const { data, isLoading, error, refetch } = useQuery({
        queryKey,
        queryFn: async () => {
            if (!wsId) return null
            const res = await apiClient.get<AcademicCalendarTemplate>(ENDPOINTS.calendarTemplates.default)
            return extractData<AcademicCalendarTemplate>(res)
        },
        enabled: Boolean(wsId),
        staleTime: 5 * 60 * 1000,
    })

    return {
        template: data ?? null,
        isLoading,
        error,
        refetch,
    }
}

export function useSaveWorkspaceCalendarTemplate() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || activeWorkspace?.id || ""

    return useMutation({
        mutationFn: async (payload: {
            name: string
            description?: string | null
            calendarType?: CalendarType
            totalWeeks?: number | null
            periods: AcademicCalendarPeriodTemplateItem[]
        }) => {
            const res = await apiClient.put<AcademicCalendarTemplate>(
                ENDPOINTS.calendarTemplates.saveDefault,
                payload
            )
            return extractData<AcademicCalendarTemplate>(res)
        },
        onSuccess: (updated) => {
            queryClient.setQueryData(["workspace-calendar-template", wsId], updated)
            queryClient.invalidateQueries({ queryKey: ["workspace-calendar-template", wsId] })
        },
    })
}
