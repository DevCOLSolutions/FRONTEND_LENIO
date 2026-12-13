import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    AcademicPeriodDto,
    GradebookStudent,
    PerformanceLevelDto,
} from "@/types/gradebook"
import { useParams } from "next/navigation"

export interface AnnualStudentPeriodGrade {
    periodId: string
    periodName: string
    weightPercentage: number
    score: number | null
    isPassing: boolean
    isClosed: boolean
    schemeId?: string | null
    gradedWeightPercentage?: number
}

export interface AnnualGradebookStudentRow {
    studentId: string
    fullName: string
    firstName: string
    lastName: string
    studentCode?: string | null
    avatarUrl?: string | null
    periodGrades: Record<string, AnnualStudentPeriodGrade>
    annualScore: number | null
    isPassing: boolean
    evaluatedWeight: number
}

export interface AnnualGradebookData {
    periods: AcademicPeriodDto[]
    students: AnnualGradebookStudentRow[]
    periodAverages: Record<string, number | null>
    annualClassAverage: number | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    performanceLevels: PerformanceLevelDto[]
    stats: {
        totalStudents: number
        passingCount: number
        failingCount: number
        passingPercentage: number
    }
}

export function useAnnualGradebook(classId?: string, periods: AcademicPeriodDto[] = []) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["annual-gradebook", effectiveClassId, periods.map((p) => p.id).join(",")],
        enabled: Boolean(effectiveClassId && periods.length > 0),
        staleTime: 1000 * 30, // 30 segundos
        queryFn: async (): Promise<AnnualGradebookData> => {
            if (!effectiveClassId) throw new Error("Class ID is required")

            const currentActive = useWorkspaceStore.getState().active
            const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
            const urlWsId = urlMatch ? urlMatch[1] : undefined

            const effectiveWorkspaceId =
                routeParams?.nanoId ??
                currentActive?.publicId ??
                currentActive?.nanoId ??
                currentActive?.id ??
                activeWorkspace?.publicId ??
                activeWorkspace?.nanoId ??
                urlWsId

            const headers: Record<string, string> = {}
            if (effectiveWorkspaceId) {
                headers["X-Workspace-Id"] = effectiveWorkspaceId
            }

            // 1. Obtener configuración de calificaciones de la clase
            const setupRes = await apiClient.get<any>(ENDPOINTS.classes.gradingSetup(effectiveClassId), {
                workspaceId: effectiveWorkspaceId,
                headers,
            }).catch(() => null)

            const setupData = setupRes?.data || setupRes || {}
            const scaleMin = setupData?.minGrade ?? 1.0
            const scaleMax = setupData?.maxGrade ?? 5.0
            const passingScore = setupData?.passingGrade ?? 3.0
            const decimalPlaces = setupData?.decimalPlaces ?? 1
            const performanceLevels = setupData?.performanceLevels || []

            // 2. Obtener lista oficial de estudiantes
            const studentsRes = await apiClient.get<any>(ENDPOINTS.classes.students(effectiveClassId), {
                workspaceId: effectiveWorkspaceId,
                headers,
            }).catch(() => null)

            const rawStudentsList: any[] =
                studentsRes?.data?.items ||
                studentsRes?.items ||
                studentsRes?.data?.students ||
                studentsRes?.students ||
                studentsRes?.data ||
                []

            const studentsMap = new Map<string, { id: string; fullName: string; firstName: string; lastName: string; studentCode?: string; avatarUrl?: string }>()

            rawStudentsList.forEach((s, idx) => {
                const sId = String(s.studentId || s.id || s.publicId || s.nanoId || `est_${idx}`)
                const firstName = s.firstName || s.nombre || (s.name ? s.name.split(" ")[0] : "") || `Estudiante ${idx + 1}`
                const lastName = s.lastName || s.apellido || (s.name ? s.name.split(" ").slice(1).join(" ") : "") || ""
                const fullName = s.fullName || s.name || `${firstName} ${lastName}`.trim() || `Estudiante ${idx + 1}`

                studentsMap.set(sId, {
                    id: sId,
                    fullName,
                    firstName,
                    lastName,
                    studentCode: s.studentCode || s.code || null,
                    avatarUrl: s.avatarUrl || s.avatar || null,
                })
            })

            // 3. Consultar la cuadrícula de cada periodo en paralelo
            const periodResults = await Promise.all(
                periods.map(async (period, idx) => {
                    const pId = String(period.id || `per_${idx}`)
                    try {
                        const gradebookEndpoint = ENDPOINTS.classes.gradebook(effectiveClassId, period.id)
                        const res = await apiClient.get<any>(gradebookEndpoint, {
                            workspaceId: effectiveWorkspaceId,
                            headers,
                        })

                        const gridResult = res?.data || res || {}
                        return {
                            periodId: pId,
                            periodName: period.name || `Periodo ${idx + 1}`,
                            weightPercentage: period.weightPercentage || 25,
                            isClosed: Boolean(period.isClosed),
                            schemeId: gridResult?.schemeId || null,
                            studentRows: gridResult?.students || gridResult?.studentRows || [],
                            columns: gridResult?.columns || [],
                            grades: gridResult?.grades || [],
                        }
                    } catch (err) {
                        console.warn(`[AnnualGradebook] Error loading period ${period.name}:`, err)
                        return {
                            periodId: pId,
                            periodName: period.name || `Periodo ${idx + 1}`,
                            weightPercentage: period.weightPercentage || 25,
                            isClosed: Boolean(period.isClosed),
                            schemeId: null,
                            studentRows: [],
                            columns: [],
                            grades: [],
                        }
                    }
                })
            )

            // 4. Mapear notas de periodos por estudiante
            const studentRowsMap = new Map<string, AnnualGradebookStudentRow>()

            // Inicializar todos los estudiantes conocidos
            studentsMap.forEach((st) => {
                studentRowsMap.set(st.id, {
                    studentId: st.id,
                    fullName: st.fullName,
                    firstName: st.firstName,
                    lastName: st.lastName,
                    studentCode: st.studentCode,
                    avatarUrl: st.avatarUrl,
                    periodGrades: {},
                    annualScore: null,
                    isPassing: false,
                    evaluatedWeight: 0,
                })
            })

            // Procesar cada periodo
            for (const pRes of periodResults) {
                for (const row of pRes.studentRows) {
                    const sId = String(row.studentId || row.id || row.publicId || "")
                    if (!sId) continue

                    let stEntry = studentRowsMap.get(sId)
                    if (!stEntry) {
                        // Si el estudiante no estaba en la lista general, agregarlo
                        const firstName = row.firstName || (row.fullName ? row.fullName.split(" ")[0] : "") || "Estudiante"
                        const lastName = row.lastName || (row.fullName ? row.fullName.split(" ").slice(1).join(" ") : "") || ""
                        stEntry = {
                            studentId: sId,
                            fullName: row.fullName || `${firstName} ${lastName}`.trim(),
                            firstName,
                            lastName,
                            studentCode: row.studentCode || null,
                            avatarUrl: row.avatarUrl || null,
                            periodGrades: {},
                            annualScore: null,
                            isPassing: false,
                            evaluatedWeight: 0,
                        }
                        studentRowsMap.set(sId, stEntry)
                    }

                    // Extraer nota final del periodo entregada por el backend en vivo
                    let finalScore: number | null = null
                    if (row.finalGrade !== undefined && row.finalGrade !== null && !isNaN(Number(row.finalGrade))) {
                        finalScore = Number(Number(row.finalGrade).toFixed(decimalPlaces))
                    } else if (row.score !== undefined && row.score !== null && !isNaN(Number(row.score))) {
                        finalScore = Number(Number(row.score).toFixed(decimalPlaces))
                    } else if (Array.isArray(row.cells) && row.cells.length > 0) {
                        // Fallback: calcular promedio ponderado de celdas si no vino finalGrade
                        let totalWeighted = 0
                        let totalWeight = 0
                        for (const cell of row.cells) {
                            if (cell && !cell.isExcused && cell.score !== null && cell.score !== undefined) {
                                const col = pRes.columns.find((c: any) => c.id === cell.nodeId)
                                const weight = col?.globalWeightPercentage || col?.localWeightPercentage || 1
                                totalWeighted += Number(cell.score) * weight
                                totalWeight += weight
                            }
                        }
                        if (totalWeight > 0) {
                            finalScore = Number((totalWeighted / totalWeight).toFixed(decimalPlaces))
                        }
                    }

                    stEntry.periodGrades[pRes.periodId] = {
                        periodId: pRes.periodId,
                        periodName: pRes.periodName,
                        weightPercentage: pRes.weightPercentage,
                        score: finalScore,
                        isPassing: finalScore !== null ? finalScore >= passingScore : false,
                        isClosed: pRes.isClosed,
                        schemeId: pRes.schemeId,
                        gradedWeightPercentage: row.gradedWeightPercentage ?? (finalScore !== null ? 100 : 0),
                    }
                }
            }

            // 5. Calcular definitiva anual ponderada para cada estudiante
            const studentsArray = Array.from(studentRowsMap.values())

            for (const student of studentsArray) {
                let totalWeighted = 0
                let totalEvaluatedWeight = 0

                for (const p of periods) {
                    const pId = String(p.id || "")
                    if (!pId) continue
                    const pGrade = student.periodGrades[pId]
                    if (pGrade && pGrade.score !== null && pGrade.score !== undefined) {
                        const weight = p.weightPercentage || 25
                        totalWeighted += pGrade.score * weight
                        totalEvaluatedWeight += weight
                    }
                }

                if (totalEvaluatedWeight > 0) {
                    const annualScore = Number((totalWeighted / totalEvaluatedWeight).toFixed(decimalPlaces))
                    student.annualScore = annualScore
                    student.isPassing = annualScore >= passingScore
                    student.evaluatedWeight = totalEvaluatedWeight
                } else {
                    student.annualScore = null
                    student.isPassing = false
                    student.evaluatedWeight = 0
                }
            }

            // 6. Promedios del grupo por periodo y promedio anual general
            const periodAverages: Record<string, number | null> = {}

            for (const p of periods) {
                const pId = String(p.id || "")
                if (!pId) continue
                const validScores = studentsArray
                    .map((s) => s.periodGrades[pId]?.score)
                    .filter((sc): sc is number => sc !== null && sc !== undefined)

                if (validScores.length > 0) {
                    const sum = validScores.reduce((a, b) => a + b, 0)
                    periodAverages[pId] = Number((sum / validScores.length).toFixed(decimalPlaces))
                } else {
                    periodAverages[pId] = null
                }
            }

            const validAnnualScores = studentsArray
                .map((s) => s.annualScore)
                .filter((sc): sc is number => sc !== null && sc !== undefined)

            const annualClassAverage =
                validAnnualScores.length > 0
                    ? Number((validAnnualScores.reduce((a, b) => a + b, 0) / validAnnualScores.length).toFixed(decimalPlaces))
                    : null

            const passingCount = validAnnualScores.filter((sc) => sc >= passingScore).length
            const failingCount = validAnnualScores.filter((sc) => sc < passingScore).length
            const passingPercentage =
                validAnnualScores.length > 0 ? Math.round((passingCount / validAnnualScores.length) * 100) : 0

            return {
                periods,
                students: studentsArray.sort((a, b) => a.fullName.localeCompare(b.fullName)),
                periodAverages,
                annualClassAverage,
                scaleMin,
                scaleMax,
                passingScore,
                decimalPlaces,
                performanceLevels,
                stats: {
                    totalStudents: studentsArray.length,
                    passingCount,
                    failingCount,
                    passingPercentage,
                },
            }
        },
    })
}
