import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
    ClassGradebookGridResponse,
    GradebookColumn,
    GradebookStudent,
    AcademicPeriodDto,
    EvaluationCategoryDto,
    PerformanceLevelDto,
    EvaluationSchemeDto,
    GradebookCellEntry,
} from "@/types/gradebook"
import { hasLeft } from "@/lib/student-active"
import { useParams } from "next/navigation"

function flattenTreeToColumns(nodes: any[], parentId: string | null = null, depth = 0): GradebookColumn[] {
    const list: GradebookColumn[] = []
    if (!Array.isArray(nodes)) return list

    for (const node of nodes) {
        if (!node) continue
        const hasChildren = Array.isArray(node.children) && node.children.length > 0
        const isExplicitLeaf = node.isLeaf === true || node.nodeType === 2 || node.nodeType === "Leaf" || node.type === "Leaf"
        // Jerarquía estricta: Eje (depth 0) -> Instrumento (depth 1) -> Actividad (depth >= 2)
        const isLeaf = isExplicitLeaf || (!hasChildren && depth >= 2)
        const isGroup = !isLeaf && (node.nodeType === 1 || node.nodeType === "Group" || node.type === "Group" || hasChildren || depth < 2)
        const weightBps = node.weightBps || Math.round((node.weightPercentage || node.localWeightPercentage || 0) * 100)
        const localWeight = Number((weightBps / 100).toFixed(1))

        const rawId = node.id || node.publicId || node.nodeId || node.evaluationNodeId
        const resolvedId = rawId ? String(rawId) : `col_${Math.random().toString(36).slice(2, 9)}`

        const rawParentId = node.parentNodeId || node.parentId || parentId
        const resolvedParentId = rawParentId ? String(rawParentId) : null

        const aliases = [
            resolvedId,
            node.id ? String(node.id) : null,
            node.publicId ? String(node.publicId) : null,
            node.nodeId ? String(node.nodeId) : null,
            node.evaluationNodeId ? String(node.evaluationNodeId) : null,
        ].filter(Boolean) as string[]

        const col: GradebookColumn = {
            id: resolvedId,
            publicId: node.publicId ? String(node.publicId) : undefined,
            nodeId: node.nodeId ? String(node.nodeId) : undefined,
            evaluationNodeId: node.evaluationNodeId ? String(node.evaluationNodeId) : undefined,
            name: node.name || "Elemento",
            type: isGroup ? "Group" : "Leaf",
            parentId: resolvedParentId,
            parentNodeId: resolvedParentId,
            weightBps,
            localWeightPercentage: localWeight,
            weightPercentage: node.weightPercentage !== undefined ? Number(node.weightPercentage) : localWeight,
            globalWeightPercentage: node.globalWeightPercentage !== undefined ? Number(node.globalWeightPercentage) : Number((weightBps / 100).toFixed(1)),
            totalLeavesCount: node.totalLeavesCount !== undefined ? Number(node.totalLeavesCount) : (isGroup ? undefined : 1),
            directChildrenCount: node.directChildrenCount !== undefined ? Number(node.directChildrenCount) : (Array.isArray(node.children) ? node.children.length : 0),
            averageLeafGlobalWeightPercentage: node.averageLeafGlobalWeightPercentage !== undefined ? Number(node.averageLeafGlobalWeightPercentage) : undefined,
            orderIndex: node.orderIndex ?? 0,
            dueDate: node.dueDate || null,
            description: node.description || null,
            color: (node as any).color || (node as any).colorHex || null,
            colorHex: (node as any).color || (node as any).colorHex || undefined,
            aliases,
        }
        list.push(col)

        if (Array.isArray(node.children) && node.children.length > 0) {
            list.push(...flattenTreeToColumns(node.children, col.id, depth + 1))
        }
    }
    return list
}

function normalizeStudentsList(rawList: any[]): GradebookStudent[] {
    if (!Array.isArray(rawList)) return []
    return rawList.map((s: any, idx: number) => {
        const rawId = s.studentId || s.publicId || s.id || s.nanoId
        const resolvedId = rawId ? String(rawId) : `est_${idx}_${Math.random().toString(36).slice(2, 7)}`
        const firstName = s.firstName || s.nombre || (s.name ? s.name.split(" ")[0] : "") || `Estudiante ${idx + 1}`
        const lastName = s.lastName || s.apellido || (s.name ? s.name.split(" ").slice(1).join(" ") : "") || ""
        const fullName = s.fullName || s.name || `${firstName} ${lastName}`.trim() || `Estudiante ${idx + 1}`

        const aliases = [
            resolvedId,
            s.studentId ? String(s.studentId) : null,
            s.publicId ? String(s.publicId) : null,
            s.id ? String(s.id) : null,
            s.nanoId ? String(s.nanoId) : null,
            s.studentCode ? String(s.studentCode) : null,
            s.code ? String(s.code) : null,
        ].filter(Boolean) as string[]

        return {
            id: resolvedId,
            publicId: s.publicId ? String(s.publicId) : undefined,
            studentId: s.studentId ? String(s.studentId) : undefined,
            studentCode: s.studentCode || s.code || s.matricula || "",
            firstName,
            lastName,
            fullName,
            avatarUrl: s.avatarUrl || s.avatar || undefined,
            aliases,
        }
    })
}

export function useGradebookGrid(classId?: string, periodId?: string, specificSchemeId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["class-gradebook-grid", effectiveClassId, periodId, specificSchemeId],
        queryFn: async (): Promise<ClassGradebookGridResponse> => {
            if (!effectiveClassId) throw new Error("ID de clase no proporcionado.")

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

            // 1. Consultar configuración de la clase (GradingSetup) y estudiantes para poblar metadatos
            let setupData: any = null
            try {
                const setupRes = await apiClient.get<any>(ENDPOINTS.classes.gradingSetup(effectiveClassId), {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                setupData = setupRes?.data || setupRes
            } catch (setupErr) {
                setupData = null
            }

            let studentsList: GradebookStudent[] = []
            try {
                const studentsRes = await apiClient.get<any>(ENDPOINTS.classes.students(effectiveClassId), {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                const rawItems = Array.isArray(studentsRes)
                    ? studentsRes
                    : studentsRes?.data || studentsRes?.items || []

                console.log("%c[RAW STUDENTS API RESPONSE]", "color: #EAB308; font-weight: bold;", {
                    rawItemsCount: rawItems.length,
                    rawItemKeys: rawItems[0] ? Object.keys(rawItems[0]) : [],
                    rawItemsSample: rawItems.slice(0, 3),
                })

                // Trasladados y retirados no entran en la planilla: sus notas no llegan en la cuadrícula
                studentsList = normalizeStudentsList(rawItems.filter((s: { status?: string | number | null }) => !hasLeft(s)))
            } catch (studentsErr) {
                studentsList = []
            }

            const periods: AcademicPeriodDto[] =
                setupData?.academicPeriods?.length
                    ? setupData.academicPeriods
                    : [
                          { id: "per_1", name: "Periodo 1", periodNumber: 1, weightPercentage: 25, isClosed: false },
                          { id: "per_2", name: "Periodo 2", periodNumber: 2, weightPercentage: 25, isClosed: false },
                          { id: "per_3", name: "Periodo 3", periodNumber: 3, weightPercentage: 25, isClosed: false },
                          { id: "per_4", name: "Periodo 4", periodNumber: 4, weightPercentage: 25, isClosed: false },
                      ]

            const performanceLevels: PerformanceLevelDto[] = setupData?.performanceLevels || [
                { name: "Bajo", shortCode: "BAJ", minScore: 1.0, maxScore: 2.9, isPassing: false, colorHex: "#EF4444" },
                { name: "Básico", shortCode: "BAS", minScore: 3.0, maxScore: 3.9, isPassing: true, colorHex: "#F59E0B" },
                { name: "Alto", shortCode: "ALT", minScore: 4.0, maxScore: 4.5, isPassing: true, colorHex: "#3B82F6" },
                { name: "Superior", shortCode: "SUP", minScore: 4.6, maxScore: 5.0, isPassing: true, colorHex: "#10B981" },
            ]

            // 2. Intentar consultar el endpoint dedicado del Gradebook con periodId
            let gridResult: any = null
            try {
                const endpoint = ENDPOINTS.classes.gradebook(effectiveClassId, periodId, specificSchemeId)
                const response = await apiClient.get<any>(endpoint, {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                gridResult = response?.value || response?.data?.value || response?.data || response
            } catch (err: any) {
                gridResult = null
            }

            if (gridResult && typeof gridResult === "object" && gridResult.schemeId) {
                const columnsMap = new Map<string, GradebookColumn>()
                const studentsMap = new Map<string, GradebookStudent>()
                const gradesMap = new Map<string, GradebookCellEntry>()
                let sourceTemplate: ClassGradebookGridResponse["sourceTemplate"] = null

                // 1. Consultar siempre el detalle estructural del esquema para obtener gradeEntries y rootNodes íntegros
                try {
                    const schemeRes = await apiClient.get<any>(
                        ENDPOINTS.evaluationSchemes.byId(gridResult.schemeId),
                        { workspaceId: effectiveWorkspaceId, headers }
                    )
                    const schemeDetail = schemeRes?.value || schemeRes?.data?.value || schemeRes?.data || schemeRes
                    sourceTemplate = schemeDetail?.sourceTemplate ?? null
                    if (Array.isArray(schemeDetail?.rootNodes) && schemeDetail.rootNodes.length > 0) {
                        const flattened = flattenTreeToColumns(schemeDetail.rootNodes)
                        for (const col of flattened) {
                            columnsMap.set(col.id, col)
                        }
                    }
                    if (Array.isArray(schemeDetail?.gradeEntries) && schemeDetail.gradeEntries.length > 0) {
                        for (const g of schemeDetail.gradeEntries) {
                            const nodeId = String(g.evaluationNodeId || g.nodeId || g.id || "")
                            const studentId = String(g.studentId || "")
                            if (nodeId && studentId) {
                                gradesMap.set(`${nodeId}_${studentId}`, {
                                    nodeId,
                                    studentId,
                                    score: g.score !== undefined && g.score !== null ? Number(g.score) : null,
                                    isExcused: Boolean(g.isExcused),
                                    feedback: g.feedback || null,
                                    gradedBy: g.gradedBy || null,
                                    gradedAtUtc: g.gradedAtUtc || null,
                                    updatedAtUtc: g.gradedAtUtc || g.updatedAtUtc || null,
                                })
                            }
                        }
                    }
                } catch (schemeDetailErr) {}

                // 2. Extraer columnas desde gridResult.columns (formato 2D del Gradebook)
                if (Array.isArray(gridResult.columns) && gridResult.columns.length > 0) {
                    for (const [idx, c] of gridResult.columns.entries()) {
                        const id = String(c.nodeId || c.id || c.publicId || c.evaluationNodeId || `col_${idx}`)
                        const isLeaf = c.isLeaf !== undefined ? Boolean(c.isLeaf) : c.nodeType === "Leaf" || c.nodeType === 2 || c.nodeType === 0
                        const isGroup = !isLeaf
                        const weightBps = c.weightBps || Math.round((c.relativeWeightPercentage || c.localWeightPercentage || c.weightPercentage || 0) * 100)
                        const localWeightPercentage = c.relativeWeightPercentage ?? c.localWeightPercentage ?? c.weightPercentage ?? Number((weightBps / 100).toFixed(1))
                        const globalWeightPercentage = c.globalWeightPercentage ?? localWeightPercentage

                        const existing = columnsMap.get(id)
                        const resolvedColor = (c as any).color || (c as any).colorHex || existing?.color || existing?.colorHex || null

                        columnsMap.set(id, {
                            id,
                            publicId: c.publicId || existing?.publicId || id,
                            nodeId: c.nodeId || existing?.nodeId || id,
                            evaluationNodeId: c.evaluationNodeId || existing?.evaluationNodeId || id,
                            name: c.name || existing?.name || "Elemento",
                            type: isGroup ? "Group" : "Leaf",
                            parentId: c.parentNodeId ? String(c.parentNodeId) : c.parentId ? String(c.parentId) : (existing?.parentId || null),
                            parentNodeId: c.parentNodeId ? String(c.parentNodeId) : c.parentId ? String(c.parentId) : (existing?.parentNodeId || null),
                            weightBps,
                            localWeightPercentage,
                            weightPercentage: c.weightPercentage !== undefined ? Number(c.weightPercentage) : localWeightPercentage,
                            globalWeightPercentage,
                            totalLeavesCount: c.totalLeavesCount !== undefined ? Number(c.totalLeavesCount) : existing?.totalLeavesCount,
                            directChildrenCount: c.directChildrenCount !== undefined ? Number(c.directChildrenCount) : existing?.directChildrenCount,
                            averageLeafGlobalWeightPercentage: c.averageLeafGlobalWeightPercentage !== undefined ? Number(c.averageLeafGlobalWeightPercentage) : existing?.averageLeafGlobalWeightPercentage,
                            isLockedByArea: Boolean(c.isLockedByArea),
                            orderIndex: c.orderIndex ?? existing?.orderIndex ?? idx,
                            dueDate: c.dueDate || existing?.dueDate || null,
                            description: c.description || existing?.description || null,
                            color: resolvedColor,
                            colorHex: resolvedColor || undefined,
                        })
                    }
                }

                // 3. Extraer estudiantes de studentsList
                for (const s of studentsList) {
                    studentsMap.set(s.id, s)
                }

                // 4. Extraer estudiantes y sus celdas de calificaciones (cells) desde gridResult.students o gridResult.studentRows
                const rawStudentRows = Array.isArray(gridResult.students)
                    ? gridResult.students
                    : Array.isArray(gridResult.studentRows)
                    ? gridResult.studentRows
                    : []

                if (rawStudentRows.length > 0) {
                    for (const row of rawStudentRows) {
                        const studentId = String(row.studentId || row.id || row.publicId || row.nanoId || "")
                        if (studentId) {
                            const firstName = row.firstName || (row.fullName ? row.fullName.split(" ")[0] : "") || "Estudiante"
                            const lastName = row.lastName || (row.fullName ? row.fullName.split(" ").slice(1).join(" ") : "") || ""
                            const fullName = row.fullName || `${firstName} ${lastName}`.trim()

                            const aliases = [
                                studentId,
                                row.id ? String(row.id) : null,
                                row.publicId ? String(row.publicId) : null,
                                row.studentId ? String(row.studentId) : null,
                                row.studentCode ? String(row.studentCode) : null,
                            ].filter(Boolean) as string[]

                            studentsMap.set(studentId, {
                                id: studentId,
                                studentId,
                                publicId: row.publicId ? String(row.publicId) : undefined,
                                studentCode: row.studentCode || "",
                                firstName,
                                lastName,
                                fullName,
                                avatarUrl: row.avatarUrl || undefined,
                                aliases,
                                finalGrade: row.finalGrade !== undefined && row.finalGrade !== null ? Number(row.finalGrade) : (row.finalScore !== undefined && row.finalScore !== null ? Number(row.finalScore) : null),
                                finalScore: row.finalGrade !== undefined && row.finalGrade !== null ? Number(row.finalGrade) : (row.finalScore !== undefined && row.finalScore !== null ? Number(row.finalScore) : null),
                                definitiveScore: row.finalGrade !== undefined && row.finalGrade !== null ? Number(row.finalGrade) : (row.finalScore !== undefined && row.finalScore !== null ? Number(row.finalScore) : null),
                                isPassing: typeof row.isPassing === "boolean" ? row.isPassing : null,
                                gradedWeightPercentage: row.gradedWeightPercentage !== undefined ? Number(row.gradedWeightPercentage) : undefined,
                                performanceLevel: row.performanceLevel,
                                cells: Array.isArray(row.cells) ? row.cells : undefined,
                                recovery: row.recovery ?? null,
                            })
                        }

                        if (Array.isArray(row.cells)) {
                            for (const cell of row.cells) {
                                const nodeId = String(cell.nodeId || cell.leafNodeId || cell.evaluationNodeId || cell.id || "")
                                if (nodeId && studentId) {
                                    const cellScore = cell.score !== undefined && cell.score !== null ? Number(cell.score) : null
                                    gradesMap.set(`${nodeId}_${studentId}`, {
                                        nodeId,
                                        studentId,
                                        score: cellScore,
                                        isExcused: Boolean(cell.isExcused),
                                        feedback: cell.feedback || null,
                                        gradedBy: cell.gradedBy || null,
                                        gradedAtUtc: cell.gradedAtUtc || null,
                                        updatedAtUtc: cell.gradedAtUtc || cell.updatedAtUtc || null,
                                    })
                                }
                            }
                        }
                    }
                }

                // 5. Extraer notas planas desde gridResult.grades si existieran
                if (Array.isArray(gridResult.grades)) {
                    for (const g of gridResult.grades) {
                        const nodeId = String(g.nodeId || g.evaluationNodeId || g.leafNodeId || "")
                        const studentId = String(g.studentId || "")
                        if (nodeId && studentId) {
                            gradesMap.set(`${nodeId}_${studentId}`, {
                                nodeId,
                                studentId,
                                score: g.score !== undefined && g.score !== null ? Number(g.score) : null,
                                isExcused: Boolean(g.isExcused),
                                feedback: g.feedback || null,
                                updatedAtUtc: g.updatedAtUtc || g.gradedAtUtc,
                            })
                        }
                    }
                }

                const columns = Array.from(columnsMap.values())
                const students = Array.from(studentsMap.values())
                const grades = Array.from(gradesMap.values())

                console.log("%c[DEBUG Gradebook API Response]", "color: #10B981; font-weight: bold;", {
                    gridResult,
                    columnsFound: columns.length,
                    studentsFound: students.length,
                    gradesFound: grades.length,
                    sampleGrades: grades.slice(0, 5),
                    sampleStudents: students.slice(0, 3),
                    sampleColumns: columns.slice(0, 3),
                })

                return {
                    classId: effectiveClassId,
                    className: gridResult.className || setupData?.className || "Clase",
                    schemeId: gridResult.schemeId,
                    academicPeriodId: gridResult.academicPeriodId || periodId || null,
                    periodId: gridResult.periodId || periodId || null,
                    hasScheme: true,
                    schemeName: gridResult.schemeName || gridResult.name || "Estructura de evaluación",
                    sourceTemplate,
                    scaleMin: gridResult.scaleMin ?? setupData?.minGrade ?? 1.0,
                    scaleMax: gridResult.scaleMax ?? setupData?.maxGrade ?? 5.0,
                    passingScore: gridResult.passingScore ?? setupData?.passingGrade ?? 3.0,
                    decimalPlaces: gridResult.decimalPlaces ?? setupData?.decimalPlaces ?? 1,
                    roundingMethod: gridResult.roundingMethod || setupData?.roundingMethod || "standard",
                    columns,
                    students,
                    grades,
                    academicPeriods: gridResult.academicPeriods || periods,
                    performanceLevels: gridResult.performanceLevels || performanceLevels,
                    recoveryRule: gridResult.recoveryRule ?? null,
                }
            }

            // 3. Verificar si existe algún esquema para esta clase y periodo en /api/v1/evaluation-schemes
            let schemesForClass: EvaluationSchemeDto[] = []
            try {
                const listEndpoint = ENDPOINTS.evaluationSchemes.list(effectiveClassId, periodId)
                const schemesRes = await apiClient.get<any>(listEndpoint, {
                    workspaceId: effectiveWorkspaceId,
                    headers,
                })
                const rawSchemes = schemesRes?.data || schemesRes
                schemesForClass = Array.isArray(rawSchemes) ? rawSchemes : []
            } catch (schemeErr) {
                schemesForClass = []
            }

            if (schemesForClass.length > 0 && schemesForClass[0]) {
                const activeScheme = schemesForClass[0]
                const schemeId = activeScheme.id || activeScheme.publicId || ""
                let columns: GradebookColumn[] = []
                let grades: GradebookCellEntry[] = []

                if (Array.isArray(activeScheme.rootNodes) && activeScheme.rootNodes.length > 0) {
                    columns = flattenTreeToColumns(activeScheme.rootNodes)
                } else if (schemeId) {
                    try {
                        const schemeRes = await apiClient.get<any>(
                            ENDPOINTS.evaluationSchemes.byId(schemeId),
                            { workspaceId: effectiveWorkspaceId, headers }
                        )
                        const schemeDetail = schemeRes?.data || schemeRes
                        if (schemeDetail?.rootNodes?.length) {
                            columns = flattenTreeToColumns(schemeDetail.rootNodes)
                        }
                        if (Array.isArray(schemeDetail?.gradeEntries)) {
                            grades = schemeDetail.gradeEntries.map((g: any) => ({
                                nodeId: g.evaluationNodeId || g.nodeId,
                                studentId: g.studentId,
                                score: g.score,
                                isExcused: Boolean(g.isExcused),
                                feedback: g.feedback,
                            }))
                        }
                    } catch (detailErr) {}
                }

                return {
                    classId: effectiveClassId,
                    className: setupData?.className || "Clase",
                    schemeId,
                    hasScheme: true,
                    schemeName: activeScheme.name || "Estructura de evaluación",
                    scaleMin: activeScheme.scaleMin ?? setupData?.minGrade ?? 1.0,
                    scaleMax: activeScheme.scaleMax ?? setupData?.maxGrade ?? 5.0,
                    passingScore: activeScheme.passingScore ?? setupData?.passingGrade ?? 3.0,
                    decimalPlaces: activeScheme.decimalPlaces ?? setupData?.decimalPlaces ?? 1,
                    roundingMethod: setupData?.roundingMethod || "standard",
                    columns,
                    students: studentsList,
                    grades,
                    academicPeriods: periods,
                    performanceLevels,
                }
            }

            // No existe esquema para la clase
            return {
                classId: effectiveClassId,
                className: setupData?.className || "Clase",
                schemeId: null,
                hasScheme: false,
                scaleMin: setupData?.minGrade ?? 1.0,
                scaleMax: setupData?.maxGrade ?? 5.0,
                passingScore: setupData?.passingGrade ?? 3.0,
                decimalPlaces: setupData?.decimalPlaces ?? 1,
                roundingMethod: setupData?.roundingMethod || "standard",
                columns: [],
                students: studentsList,
                grades: [],
                academicPeriods: periods,
                performanceLevels,
            }
        },
        enabled: Boolean(effectiveClassId),
        staleTime: 1000 * 15,
    })
}
