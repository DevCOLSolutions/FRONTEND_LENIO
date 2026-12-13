import { http, HttpResponse, delay } from "msw"
import {
    ClassGradebookGridResponse,
    GradebookColumn,
    GradebookStudent,
    GradebookCellEntry,
    AcademicPeriodDto,
    PerformanceLevelDto,
    ClassGradingSetup,
    GradingTemplateDto,
    CreateEvaluationSchemeRequest,
    RecordGradeRequest,
    BulkRecordGradesRequest,
    AddEvaluationNodeRequest,
    UpdateNodeWeightRequest,
    UpdateGradingSetupRequest,
    SaveTemplateFromClassRequest,
} from "@/types/gradebook"

const mockStudents: GradebookStudent[] = [
    { id: "est_1", firstName: "Juan", lastName: "Pérez", fullName: "Juan Pérez", studentCode: "2026-001" },
    { id: "est_2", firstName: "María", lastName: "López", fullName: "María López", studentCode: "2026-002" },
    { id: "est_3", firstName: "Carlos", lastName: "Ruiz", fullName: "Carlos Ruiz", studentCode: "2026-003" },
    { id: "est_4", firstName: "Valentina", lastName: "García", fullName: "Valentina García", studentCode: "2026-004" },
    { id: "est_5", firstName: "Santiago", lastName: "Martínez", fullName: "Santiago Martínez", studentCode: "2026-005" },
    { id: "est_6", firstName: "Isabella", lastName: "Torres", fullName: "Isabella Torres", studentCode: "2026-006" },
]

const mockPeriods: AcademicPeriodDto[] = [
    { id: "per_1", name: "Periodo 1", periodNumber: 1, weightPercentage: 25, startDate: "2026-02-01", endDate: "2026-04-15", isClosed: false },
    { id: "per_2", name: "Periodo 2", periodNumber: 2, weightPercentage: 25, startDate: "2026-04-16", endDate: "2026-06-30", isClosed: false },
    { id: "per_3", name: "Periodo 3", periodNumber: 3, weightPercentage: 25, startDate: "2026-07-15", endDate: "2026-09-30", isClosed: false },
    { id: "per_4", name: "Periodo 4", periodNumber: 4, weightPercentage: 25, startDate: "2026-10-01", endDate: "2026-11-30", isClosed: false },
]

const mockPerformanceLevels: PerformanceLevelDto[] = [
    { name: "Bajo", shortCode: "BAJ", minScore: 1.0, maxScore: 2.9, isPassing: false, colorHex: "#EF4444" },
    { name: "Básico", shortCode: "BAS", minScore: 3.0, maxScore: 3.9, isPassing: true, colorHex: "#F59E0B" },
    { name: "Alto", shortCode: "ALT", minScore: 4.0, maxScore: 4.5, isPassing: true, colorHex: "#3B82F6" },
    { name: "Superior", shortCode: "SUP", minScore: 4.6, maxScore: 5.0, isPassing: true, colorHex: "#10B981" },
]

let mockColumns: GradebookColumn[] = [
    // Grupos / Categorías de Periodo 1
    { id: "grp_1", name: "Evaluaciones Parciales", type: "Group", parentId: "per_1", periodId: "per_1", localWeightPercentage: 40, globalWeightPercentage: 10, orderIndex: 1 },
    { id: "grp_2", name: "Talleres y Trabajos", type: "Group", parentId: "per_1", periodId: "per_1", localWeightPercentage: 40, globalWeightPercentage: 10, orderIndex: 2 },
    { id: "grp_3", name: "Autoevaluación", type: "Group", parentId: "per_1", periodId: "per_1", localWeightPercentage: 20, globalWeightPercentage: 5, orderIndex: 3 },

    // Actividades (Leafs) dentro de las categorías
    { id: "act_1", name: "Parcial 1: Álgebra", type: "Leaf", parentId: "grp_1", periodId: "per_1", localWeightPercentage: 50, globalWeightPercentage: 5, orderIndex: 1, dueDate: "2026-03-10" },
    { id: "act_2", name: "Parcial 2: Funciones", type: "Leaf", parentId: "grp_1", periodId: "per_1", localWeightPercentage: 50, globalWeightPercentage: 5, orderIndex: 2, dueDate: "2026-04-05" },
    { id: "act_3", name: "Taller 1: Ecuaciones", type: "Leaf", parentId: "grp_2", periodId: "per_1", localWeightPercentage: 50, globalWeightPercentage: 5, orderIndex: 3, dueDate: "2026-02-20" },
    { id: "act_4", name: "Taller 2: Geometría", type: "Leaf", parentId: "grp_2", periodId: "per_1", localWeightPercentage: 50, globalWeightPercentage: 5, orderIndex: 4, dueDate: "2026-03-25" },
    { id: "act_5", name: "Autoevaluación P1", type: "Leaf", parentId: "grp_3", periodId: "per_1", localWeightPercentage: 100, globalWeightPercentage: 5, orderIndex: 5, dueDate: "2026-04-10" },
]

let mockGrades: GradebookCellEntry[] = [
    { nodeId: "act_1", studentId: "est_1", score: 4.5, isExcused: false },
    { nodeId: "act_2", studentId: "est_1", score: 4.2, isExcused: false },
    { nodeId: "act_3", studentId: "est_1", score: 4.8, isExcused: false },
    { nodeId: "act_4", studentId: "est_1", score: 4.0, isExcused: false },
    { nodeId: "act_5", studentId: "est_1", score: 4.5, isExcused: false },

    { nodeId: "act_1", studentId: "est_2", score: 3.2, isExcused: false },
    { nodeId: "act_2", studentId: "est_2", score: 3.5, isExcused: false },
    { nodeId: "act_3", studentId: "est_2", score: 3.0, isExcused: false },
    { nodeId: "act_4", studentId: "est_2", score: 3.8, isExcused: false },
    { nodeId: "act_5", studentId: "est_2", score: 4.0, isExcused: false },

    { nodeId: "act_1", studentId: "est_3", score: 2.5, isExcused: false },
    { nodeId: "act_2", studentId: "est_3", score: 2.8, isExcused: false },
    { nodeId: "act_3", studentId: "est_3", score: 3.0, isExcused: false },
    { nodeId: "act_4", studentId: "est_3", score: 2.2, isExcused: false },
    { nodeId: "act_5", studentId: "est_3", score: 3.5, isExcused: false },

    { nodeId: "act_1", studentId: "est_4", score: 4.9, isExcused: false },
    { nodeId: "act_2", studentId: "est_4", score: 5.0, isExcused: false },
    { nodeId: "act_3", studentId: "est_4", score: 4.8, isExcused: false },
    { nodeId: "act_4", studentId: "est_4", score: 4.7, isExcused: false },
    { nodeId: "act_5", studentId: "est_4", score: 5.0, isExcused: false },

    { nodeId: "act_1", studentId: "est_5", score: 3.8, isExcused: false },
    { nodeId: "act_2", studentId: "est_5", score: 3.5, isExcused: false },
    { nodeId: "act_3", studentId: "est_5", score: 4.0, isExcused: false },
    { nodeId: "act_4", studentId: "est_5", score: 3.6, isExcused: false },
    { nodeId: "act_5", studentId: "est_5", score: 4.0, isExcused: false },

    { nodeId: "act_1", studentId: "est_6", score: 2.4, isExcused: false },
    { nodeId: "act_2", studentId: "est_6", score: 2.0, isExcused: false },
    { nodeId: "act_3", studentId: "est_6", score: 3.0, isExcused: false },
    { nodeId: "act_4", studentId: "est_6", score: 2.5, isExcused: false },
    { nodeId: "act_5", studentId: "est_6", score: 3.0, isExcused: false },
]

const mockTemplates: GradingTemplateDto[] = [
    {
        id: "tmpl_1",
        name: "Estándar 4 Periodos (Decreto 1290 Colombia)",
        description: "4 Periodos al 25% con escala de 1.0 a 5.0 y corte en 3.0",
        gradingScaleType: 1,
        minGrade: 1.0,
        maxGrade: 5.0,
        passingGrade: 3.0,
        decimalPlaces: 1,
        academicPeriods: mockPeriods,
        evaluationCategories: [
            { id: "cat_1", name: "Evaluaciones Parciales", weightPercentage: 40, colorHex: "#3B82F6" },
            { id: "cat_2", name: "Talleres y Trabajos", weightPercentage: 40, colorHex: "#10B981" },
            { id: "cat_3", name: "Autoevaluación", weightPercentage: 20, colorHex: "#F59E0B" },
        ],
        performanceLevels: mockPerformanceLevels,
    },
]

export const evaluationsHandlers = [
    // GET /api/v1/classes/:classId/gradebook
    http.get("/api/v1/classes/:classId/gradebook", async ({ params }) => {
        await delay(200)
        const { classId } = params

        const grid: ClassGradebookGridResponse = {
            classId: String(classId),
            className: "Matemáticas 10°A",
            schemeId: "sch_mock_1",
            hasScheme: true,
            schemeName: "Esquema Matemáticas 10° - 2026",
            scaleMin: 1.0,
            scaleMax: 5.0,
            passingScore: 3.0,
            decimalPlaces: 1,
            roundingMethod: "standard",
            columns: mockColumns,
            students: mockStudents,
            grades: mockGrades,
            academicPeriods: mockPeriods,
            performanceLevels: mockPerformanceLevels,
        }

        return HttpResponse.json({ success: true, data: grid })
    }),

    // Alias compatibilidad
    http.get("/api/v1/classes/:classId/gradebook-grid", async ({ params }) => {
        await delay(150)
        const { classId } = params

        const grid: ClassGradebookGridResponse = {
            classId: String(classId),
            className: "Matemáticas 10°A",
            schemeId: "sch_mock_1",
            hasScheme: true,
            scaleMin: 1.0,
            scaleMax: 5.0,
            passingScore: 3.0,
            decimalPlaces: 1,
            roundingMethod: "standard",
            columns: mockColumns,
            students: mockStudents,
            grades: mockGrades,
            academicPeriods: mockPeriods,
            performanceLevels: mockPerformanceLevels,
        }

        return HttpResponse.json({ success: true, data: grid })
    }),

    // GET /api/v1/evaluation-schemes
    http.get("/api/v1/evaluation-schemes", async () => {
        await delay(150)
        return HttpResponse.json({
            success: true,
            data: [
                {
                    id: "sch_mock_1",
                    publicId: "sch_mock_1",
                    workspaceId: "wks_mock",
                    name: "Esquema Matemáticas 10° - 2026",
                    description: "Evaluación por competencias",
                    scaleMin: 1.0,
                    scaleMax: 5.0,
                    passingScore: 3.0,
                    decimalPlaces: 1,
                    isTemplate: false,
                    classId: "cls_mock",
                    nodesCount: mockColumns.length,
                    createdAtUtc: "2026-08-29T10:00:00Z",
                },
            ],
        })
    }),

    // GET /api/v1/evaluation-schemes/:schemeId
    http.get("/api/v1/evaluation-schemes/:schemeId", async ({ params }) => {
        await delay(150)
        const { schemeId } = params
        return HttpResponse.json({
            success: true,
            data: {
                id: String(schemeId),
                name: "Esquema Matemáticas 10° - 2026",
                scaleMin: 1.0,
                scaleMax: 5.0,
                passingScore: 3.0,
                decimalPlaces: 1,
                isTemplate: false,
                rootNodes: mockColumns.filter((c) => !c.parentId),
                gradeEntries: mockGrades,
            },
        })
    }),

    // POST /api/v1/evaluation-schemes
    http.post("/api/v1/evaluation-schemes", async ({ request }) => {
        await delay(200)
        const body = (await request.json()) as CreateEvaluationSchemeRequest
        const newSchemeId = `sch_${Date.now().toString(36)}`

        // Si incluye nodos iniciales, crearlos en mockColumns
        if (Array.isArray(body.initialNodes)) {
            body.initialNodes.forEach((node, idx) => {
                mockColumns.push({
                    id: `grp_${Date.now().toString(36)}_${idx}`,
                    name: node.name,
                    type: node.nodeType === 1 || node.nodeType === "Group" ? "Group" : "Leaf",
                    parentId: "per_1",
                    periodId: "per_1",
                    weightBps: node.weightBps || 2000,
                    localWeightPercentage: Number((node.weightBps / 100).toFixed(1)),
                    globalWeightPercentage: Number((node.weightBps / 400).toFixed(1)),
                    orderIndex: idx + 1,
                })
            })
        }

        const created = {
            id: newSchemeId,
            publicId: newSchemeId,
            name: body.name,
            description: body.description || null,
            scaleMin: body.scaleMin ?? 1.0,
            scaleMax: body.scaleMax ?? 5.0,
            passingScore: body.passingScore ?? 3.0,
            decimalPlaces: body.decimalPlaces ?? 1,
            isTemplate: Boolean(body.isTemplate),
            classId: body.classId || null,
            nodesCount: mockColumns.length,
            createdAtUtc: new Date().toISOString(),
        }

        return HttpResponse.json({ success: true, data: created })
    }),

    // POST /api/v1/evaluation-schemes/:schemeId/nodes/:nodeId/grades
    http.post("/api/v1/evaluation-schemes/:schemeId/nodes/:nodeId/grades", async ({ params, request }) => {
        await delay(100)
        const { nodeId } = params
        const body = (await request.json()) as RecordGradeRequest
        const index = mockGrades.findIndex(
            (g) => g.nodeId === nodeId && g.studentId === body.studentId
        )

        const entry: GradebookCellEntry = {
            nodeId: String(nodeId),
            studentId: body.studentId,
            score: body.isExcused ? null : body.score,
            isExcused: Boolean(body.isExcused),
            feedback: body.feedback || null,
            gradedBy: "usr_docente_actual",
            gradedAtUtc: new Date().toISOString(),
            updatedAtUtc: new Date().toISOString(),
        }

        if (index >= 0) {
            mockGrades[index] = entry
        } else {
            mockGrades.push(entry)
        }

        return HttpResponse.json({ success: true, data: entry })
    }),

    // POST /api/v1/evaluation-schemes/:schemeId/grades/bulk
    http.post("/api/v1/evaluation-schemes/:schemeId/grades/bulk", async ({ request }) => {
        await delay(150)
        const body = (await request.json()) as BulkRecordGradesRequest
        const { grades } = body

        for (const item of grades || []) {
            const index = mockGrades.findIndex((g) => g.nodeId === item.nodeId && g.studentId === item.studentId)
            const entry: GradebookCellEntry = {
                nodeId: item.nodeId,
                studentId: item.studentId,
                score: item.isExcused ? null : item.score,
                isExcused: Boolean(item.isExcused),
                feedback: item.feedback || null,
                gradedBy: "usr_docente_actual",
                gradedAtUtc: new Date().toISOString(),
                updatedAtUtc: new Date().toISOString(),
            }
            if (index >= 0) {
                mockGrades[index] = entry
            } else {
                mockGrades.push(entry)
            }
        }

        return HttpResponse.json({ success: true, count: grades?.length || 0 })
    }),

    // POST /api/v1/evaluation-schemes/:schemeId/nodes
    http.post("/api/v1/evaluation-schemes/:schemeId/nodes", async ({ request }) => {
        await delay(150)
        const body = (await request.json()) as AddEvaluationNodeRequest
        const newNodeId = `node_${Date.now().toString(36)}`
        const isGroup = body.nodeType === 1 || body.nodeType === "Group" || body.type === "Group"

        const newCol: GradebookColumn = {
            id: newNodeId,
            name: body.name,
            type: isGroup ? "Group" : "Leaf",
            parentId: body.parentNodeId || body.parentId || "per_1",
            periodId: (body.parentNodeId || body.parentId)?.startsWith("per_") ? (body.parentNodeId || body.parentId) : "per_1",
            weightBps: body.weightBps || 2000,
            localWeightPercentage: Number(((body.weightBps || 2000) / 100).toFixed(1)),
            globalWeightPercentage: 5,
            orderIndex: body.orderIndex || mockColumns.length + 1,
            dueDate: body.dueDate || null,
        }

        mockColumns.push(newCol)
        return HttpResponse.json({ success: true, data: newCol })
    }),

    // PATCH /api/v1/evaluation-schemes/:schemeId/nodes/:nodeId/weight
    http.patch("/api/v1/evaluation-schemes/:schemeId/nodes/:nodeId/weight", async ({ params, request }) => {
        await delay(150)
        const { nodeId } = params
        const body = (await request.json()) as UpdateNodeWeightRequest
        const col = mockColumns.find((c) => c.id === nodeId)
        if (col) {
            col.weightBps = body.newWeightBps
            col.localWeightPercentage = Number((body.newWeightBps / 100).toFixed(1))
        }
        return HttpResponse.json({ success: true })
    }),

    // DELETE /api/v1/evaluation-schemes/:schemeId/nodes/:nodeId
    http.delete("/api/v1/evaluation-schemes/:schemeId/nodes/:nodeId", async ({ params }) => {
        await delay(150)
        const { nodeId } = params
        mockColumns = mockColumns.filter((c) => c.id !== nodeId && c.parentId !== nodeId)
        mockGrades = mockGrades.filter((g) => g.nodeId !== nodeId)
        return HttpResponse.json({ success: true })
    }),

    // POST /api/v1/classes/:classId/periods/:periodId/close
    http.post("/api/v1/classes/:classId/periods/:periodId/close", async ({ params }) => {
        await delay(200)
        const { periodId } = params
        const period = mockPeriods.find((p) => p.id === periodId)
        if (period) {
            period.isClosed = true
        }

        const consolidated = {
            periodId: String(periodId),
            periodName: period?.name || "Periodo 1",
            periodNumber: period?.periodNumber || 1,
            classId: "cls_mock",
            className: "Matemáticas 10°A",
            isClosed: true,
            closedAtUtc: new Date().toISOString(),
            closedBy: "Profesor Titular",
            students: mockStudents.map((s, idx) => ({
                studentId: s.id,
                firstName: s.firstName,
                lastName: s.lastName,
                fullName: s.fullName,
                studentCode: s.studentCode,
                finalScore: idx === 2 ? 2.8 : idx === 5 ? 2.6 : 4.2 + (idx % 3) * 0.2,
                isPassing: idx !== 2 && idx !== 5,
                performanceLevel: idx === 2 || idx === 5 ? "Bajo" : idx === 3 ? "Superior" : "Alto",
                consolidatedAtUtc: new Date().toISOString(),
            })),
        }

        return HttpResponse.json({ success: true, data: consolidated })
    }),

    // POST /api/v1/classes/:classId/periods/:periodId/reopen
    http.post("/api/v1/classes/:classId/periods/:periodId/reopen", async ({ params }) => {
        await delay(150)
        const { periodId } = params
        const period = mockPeriods.find((p) => p.id === periodId)
        if (period) {
            period.isClosed = false
        }
        return HttpResponse.json({ success: true })
    }),

    // GET /api/v1/classes/:classId/periods/:periodId/consolidated
    http.get("/api/v1/classes/:classId/periods/:periodId/consolidated", async ({ params }) => {
        await delay(200)
        const { periodId } = params
        const period = mockPeriods.find((p) => p.id === periodId)

        const consolidated = {
            periodId: String(periodId),
            periodName: period?.name || "Periodo 1",
            periodNumber: period?.periodNumber || 1,
            classId: "cls_mock",
            className: "Matemáticas 10°A",
            isClosed: Boolean(period?.isClosed),
            closedAtUtc: new Date().toISOString(),
            closedBy: "Profesor Titular",
            students: mockStudents.map((s, idx) => ({
                studentId: s.id,
                firstName: s.firstName,
                lastName: s.lastName,
                fullName: s.fullName,
                studentCode: s.studentCode,
                finalScore: idx === 2 ? 2.8 : idx === 5 ? 2.6 : 4.2 + (idx % 3) * 0.2,
                isPassing: idx !== 2 && idx !== 5,
                performanceLevel: idx === 2 || idx === 5 ? "Bajo" : idx === 3 ? "Superior" : "Alto",
                consolidatedAtUtc: new Date().toISOString(),
            })),
        }

        return HttpResponse.json({ success: true, data: consolidated })
    }),

    // GET /api/v1/classes/:classId/grading-setup
    http.get("/api/v1/classes/:classId/grading-setup", async () => {
        await delay(150)
        const setup: ClassGradingSetup = {
            classPublicId: "cls_mock",
            minGrade: 1.0,
            maxGrade: 5.0,
            passingGrade: 3.0,
            decimalPlaces: 1,
            gradingScaleType: "Numeric",
            roundingMethod: "standard",
            academicPeriods: mockPeriods,
            evaluationCategories: [
                { id: "cat_1", name: "Evaluaciones Parciales", weightPercentage: 40, colorHex: "#3B82F6" },
                { id: "cat_2", name: "Talleres y Trabajos", weightPercentage: 40, colorHex: "#10B981" },
                { id: "cat_3", name: "Autoevaluación", weightPercentage: 20, colorHex: "#F59E0B" },
            ],
            performanceLevels: mockPerformanceLevels,
        }
        return HttpResponse.json({ success: true, data: setup })
    }),

    // PUT /api/v1/classes/:classId/grading-setup
    http.put("/api/v1/classes/:classId/grading-setup", async ({ request }) => {
        await delay(200)
        const body = (await request.json()) as UpdateGradingSetupRequest
        return HttpResponse.json({ success: true, data: body })
    }),

    // GET /api/v1/grading-templates
    http.get("/api/v1/grading-templates", async () => {
        await delay(150)
        return HttpResponse.json({ success: true, data: mockTemplates })
    }),

    // POST /api/v1/grading-templates/from-class/:classId
    http.post("/api/v1/grading-templates/from-class/:classId", async ({ request }) => {
        await delay(200)
        const body = (await request.json()) as SaveTemplateFromClassRequest & { templateName?: string }
        const newTemplate: GradingTemplateDto = {
            id: `tmpl_${Date.now().toString(36)}`,
            name: body.templateName || body.name,
            description: body.description,
            gradingScaleType: 1,
            minGrade: 1.0,
            maxGrade: 5.0,
            passingGrade: 3.0,
            decimalPlaces: 1,
            academicPeriods: mockPeriods,
            evaluationCategories: [
                { id: "cat_1", name: "Evaluaciones Parciales", weightPercentage: 40, colorHex: "#3B82F6" },
                { id: "cat_2", name: "Talleres y Trabajos", weightPercentage: 40, colorHex: "#10B981" },
                { id: "cat_3", name: "Autoevaluación", weightPercentage: 20, colorHex: "#F59E0B" },
            ],
            performanceLevels: mockPerformanceLevels,
        }
        mockTemplates.push(newTemplate)
        return HttpResponse.json({ success: true, data: newTemplate })
    }),

    // POST /api/v1/classes/:classId/apply-template/:templateId
    http.post("/api/v1/classes/:classId/apply-template/:templateId", async () => {
        await delay(200)
        return HttpResponse.json({ success: true })
    }),
]
