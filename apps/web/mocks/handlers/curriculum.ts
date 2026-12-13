import { http, HttpResponse, delay } from "msw"
import {
    CurriculumResponse,
    CreateAreaPayload,
    CreateGradeLevelPayload,
    CreateSubjectPayload,
    UpdateSubjectPayload,
    GradeLevel,
    SubjectItem,
} from "@/types/curriculum"

export const mockCurriculum: CurriculumResponse = {
    educationSystem: {
        id: "sys_co",
        name: "Sistema Educativo Colombiano (Ley 115)",
        countryCode: "CO",
        isTemplate: false,
    },
    gradeLevels: [
        { id: "grd_pre", name: "Transición", shortCode: "TR", stage: "Preschool", order: 0, isActive: true },
        { id: "grd_1", name: "1° Primero", shortCode: "1°", stage: "Primary", order: 1, isActive: true },
        { id: "grd_2", name: "2° Segundo", shortCode: "2°", stage: "Primary", order: 2, isActive: true },
        { id: "grd_3", name: "3° Tercero", shortCode: "3°", stage: "Primary", order: 3, isActive: true },
        { id: "grd_4", name: "4° Cuarto", shortCode: "4°", stage: "Primary", order: 4, isActive: true },
        { id: "grd_5", name: "5° Quinto", shortCode: "5°", stage: "Primary", order: 5, isActive: true },
        { id: "grd_6", name: "6° Sexto", shortCode: "6°", stage: "Secondary", order: 6, isActive: true },
        { id: "grd_7", name: "7° Séptimo", shortCode: "7°", stage: "Secondary", order: 7, isActive: true },
        { id: "grd_8", name: "8° Octavo", shortCode: "8°", stage: "Secondary", order: 8, isActive: true },
        { id: "grd_9", name: "9° Noveno", shortCode: "9°", stage: "Secondary", order: 9, isActive: true },
        { id: "grd_10", name: "10° Décimo", shortCode: "10°", stage: "Middle", order: 10, isActive: true },
        { id: "grd_11", name: "11° Undécimo", shortCode: "11°", stage: "Middle", order: 11, isActive: true },
    ],
    areas: [
        {
            id: "area_mat",
            name: "Matemáticas",
            code: "MAT",
            order: 1,
            isRequired: true,
            subjects: [
                { id: "subj_mat", areaId: "area_mat", name: "Matemáticas", academicGradeId: "grd_10", gradeId: "grd_10", gradeName: "10° Décimo", order: 0, isActive: true },
                { id: "subj_geom", areaId: "area_mat", name: "Geometría", academicGradeId: "grd_9", gradeId: "grd_9", gradeName: "9° Noveno", order: 1, isActive: true },
                { id: "subj_calc", areaId: "area_mat", name: "Cálculo", academicGradeId: "grd_11", gradeId: "grd_11", gradeName: "11° Undécimo", order: 2, isActive: true },
                { id: "subj_est", areaId: "area_mat", name: "Estadística", academicGradeId: null, gradeId: null, order: 3, isActive: true },
            ],
        },
        {
            id: "area_hum",
            name: "Humanidades, Lengua Castellana e Idiomas Extranjeros",
            code: "HUM",
            order: 2,
            isRequired: true,
            subjects: [
                { id: "subj_leng", areaId: "area_hum", name: "Lengua Castellana", order: 0, isActive: true },
                { id: "subj_ing", areaId: "area_hum", name: "Inglés", order: 1, isActive: true },
                { id: "subj_lit", areaId: "area_hum", name: "Literatura", order: 2, isActive: true },
            ],
        },
        {
            id: "area_nat",
            name: "Ciencias Naturales y Educación Ambiental",
            code: "NAT",
            order: 3,
            isRequired: true,
            subjects: [
                { id: "subj_bio", areaId: "area_nat", name: "Biología", academicGradeId: "grd_10", gradeId: "grd_10", gradeName: "10° Décimo", order: 0, isActive: true },
                { id: "subj_fis", areaId: "area_nat", name: "Física", academicGradeId: "grd_10", gradeId: "grd_10", gradeName: "10° Décimo", order: 1, isActive: true },
                { id: "subj_qui", areaId: "area_nat", name: "Química", academicGradeId: "grd_11", gradeId: "grd_11", gradeName: "11° Undécimo", order: 2, isActive: true },
            ],
        },
        {
            id: "area_soc",
            name: "Ciencias Sociales, Historia, Geografía y Democracia",
            code: "SOC",
            order: 4,
            isRequired: true,
            subjects: [
                { id: "subj_hist", areaId: "area_soc", name: "Historia", order: 0, isActive: true },
                { id: "subj_geo", areaId: "area_soc", name: "Geografía", order: 1, isActive: true },
            ],
        },
        {
            id: "area_art",
            name: "Educación Artística y Cultural",
            code: "ART",
            order: 5,
            isRequired: false,
            subjects: [
                { id: "subj_art", areaId: "area_art", name: "Artes Plásticas", order: 0, isActive: true },
                { id: "subj_mus", areaId: "area_art", name: "Música", order: 1, isActive: true },
            ],
        },
        {
            id: "area_edufis",
            name: "Educación Física, Recreación y Deportes",
            code: "EFI",
            order: 6,
            isRequired: false,
            subjects: [
                { id: "subj_edufis", areaId: "area_edufis", name: "Educación Física", order: 0, isActive: true },
            ],
        },
    ],
}

export const curriculumHandlers = [
    http.get("/api/v1/curriculum", async () => {
        await delay(250)
        return HttpResponse.json({ data: mockCurriculum })
    }),
    http.post("/api/v1/curriculum/areas", async ({ request }) => {
        await delay(250)
        const body = (await request.json()) as CreateAreaPayload
        const newArea = {
            id: `area_${Date.now().toString(36)}`,
            name: body.name,
            code: body.code ?? null,
            order: body.order ?? (mockCurriculum.areas.length + 1),
            description: body.description ?? null,
            isRequired: body.isRequired ?? true,
            subjects: [],
        }
        mockCurriculum.areas.push(newArea)
        return HttpResponse.json({ data: newArea }, { status: 201 })
    }),
    http.post("/curriculum/areas", async ({ request }) => {
        await delay(250)
        const body = (await request.json()) as CreateAreaPayload
        const newArea = {
            id: `area_${Date.now().toString(36)}`,
            name: body.name,
            code: body.code ?? null,
            order: body.order ?? (mockCurriculum.areas.length + 1),
            description: body.description ?? null,
            isRequired: body.isRequired ?? true,
            subjects: [],
        }
        mockCurriculum.areas.push(newArea)
        return HttpResponse.json({ data: newArea }, { status: 201 })
    }),
    http.put("/api/v1/curriculum/areas/:areaId", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as Partial<CreateAreaPayload>
        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }
        if (body.name !== undefined) area.name = body.name
        if (body.code !== undefined) area.code = body.code
        if (body.description !== undefined) area.description = body.description
        if (body.order !== undefined) area.order = body.order
        if (body.isRequired !== undefined) area.isRequired = body.isRequired
        return HttpResponse.json({ data: area })
    }),
    http.put("/curriculum/areas/:areaId", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as Partial<CreateAreaPayload>
        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }
        if (body.name !== undefined) area.name = body.name
        if (body.code !== undefined) area.code = body.code
        if (body.description !== undefined) area.description = body.description
        if (body.order !== undefined) area.order = body.order
        if (body.isRequired !== undefined) area.isRequired = body.isRequired
        return HttpResponse.json({ data: area })
    }),
    http.delete("/api/v1/curriculum/areas/:areaId", async ({ params }) => {
        await delay(250)
        const { areaId } = params
        mockCurriculum.areas = mockCurriculum.areas.filter((a) => a.id !== areaId)
        return new HttpResponse(null, { status: 204 })
    }),
    http.delete("/curriculum/areas/:areaId", async ({ params }) => {
        await delay(250)
        const { areaId } = params
        mockCurriculum.areas = mockCurriculum.areas.filter((a) => a.id !== areaId)
        return new HttpResponse(null, { status: 204 })
    }),
    http.put("/api/v1/curriculum/areas/:areaId/weighting", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as any

        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }

        area.evaluationRule = body.evaluationRule
        if (Array.isArray(body.subjects)) {
            for (const item of body.subjects) {
                const sub = (area.subjects || []).find((s) => s.id === item.subjectId)
                if (sub) {
                    if (item.weightPercentage !== undefined) sub.weightPercentage = item.weightPercentage
                    if (item.isRequiredForAreaApproval !== undefined) sub.isRequiredForAreaApproval = item.isRequiredForAreaApproval
                    sub.effectiveWeightPercentage = item.weightPercentage ?? undefined
                }
            }
        }

        return HttpResponse.json({ success: true, data: area })
    }),
    http.put("/curriculum/areas/:areaId/weighting", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as any

        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }

        area.evaluationRule = body.evaluationRule
        if (Array.isArray(body.subjects)) {
            for (const item of body.subjects) {
                const sub = (area.subjects || []).find((s) => s.id === item.subjectId)
                if (sub) {
                    if (item.weightPercentage !== undefined) sub.weightPercentage = item.weightPercentage
                    if (item.isRequiredForAreaApproval !== undefined) sub.isRequiredForAreaApproval = item.isRequiredForAreaApproval
                    sub.effectiveWeightPercentage = item.weightPercentage ?? undefined
                }
            }
        }

        return HttpResponse.json({ success: true, data: area })
    }),
    http.post("/api/v1/curriculum/areas/:areaId/subjects", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as CreateSubjectPayload

        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }

        const matchedGrade = body.academicGradeId
            ? mockCurriculum.gradeLevels.find((g) => g.id === body.academicGradeId)
            : null

        const newSubject = {
            id: `subj_${Date.now().toString(36)}`,
            areaId: area.id,
            curriculumAreaId: area.id,
            name: body.name,
            order: Number(body.order) || ((area.subjects || []).length + 1),
            academicYear: Number(body.academicYear) || 2026,
            code: body.code ?? null,
            description: body.description ?? null,
            academicGradeId: body.academicGradeId ?? null,
            gradeId: body.academicGradeId ?? null,
            gradeName: matchedGrade?.name ?? undefined,
            weeklyHours: body.weeklyHours !== null && body.weeklyHours !== undefined ? Number(body.weeklyHours) : null,
            isActive: true,
        }

        if (!area.subjects) area.subjects = []
        area.subjects.push(newSubject)

        return HttpResponse.json({ success: true, data: newSubject }, { status: 201 })
    }),
    http.post("/curriculum/areas/:areaId/subjects", async ({ params, request }) => {
        await delay(250)
        const { areaId } = params
        const body = (await request.json()) as CreateSubjectPayload

        const area = mockCurriculum.areas.find((a) => a.id === areaId)
        if (!area) {
            return HttpResponse.json({ detail: "Área curricular no encontrada." }, { status: 404 })
        }

        const newSubject = {
            id: `subj_${Date.now().toString(36)}`,
            areaId: area.id,
            curriculumAreaId: area.id,
            name: body.name,
            order: Number(body.order) || ((area.subjects || []).length + 1),
            academicYear: Number(body.academicYear) || 2026,
            code: body.code ?? null,
            description: body.description ?? null,
            academicGradeId: body.academicGradeId ?? null,
            gradeId: body.academicGradeId ?? null,
            weeklyHours: body.weeklyHours !== null && body.weeklyHours !== undefined ? Number(body.weeklyHours) : null,
            isActive: true,
        }

        if (!area.subjects) area.subjects = []
        area.subjects.push(newSubject)

        return HttpResponse.json({ success: true, data: newSubject }, { status: 201 })
    }),
    http.post("/api/v1/curriculum/grade-levels", async ({ request }) => {
        await delay(250)
        const body = (await request.json()) as CreateGradeLevelPayload
        const newGrade = {
            id: `grd_${Date.now().toString(36)}`,
            name: body.name,
            shortCode: body.shortCode ?? null,
            order: Number(body.order) || (mockCurriculum.gradeLevels.length + 1),
            stage: body.stage ?? "Secondary",
            description: body.description ?? null,
            isActive: true,
        } as GradeLevel
        mockCurriculum.gradeLevels.push(newGrade)
        return HttpResponse.json({ data: newGrade }, { status: 201 })
    }),
    http.post("/api/v1/academic-grades/bulk", async ({ request }) => {
        await delay(250)
        const body = (await request.json()) as { grades: CreateGradeLevelPayload[] }
        const newGrades: GradeLevel[] = []
        if (Array.isArray(body?.grades)) {
            for (const g of body.grades) {
                const newGrade = {
                    id: `grd_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
                    name: g.name,
                    shortCode: g.shortCode ?? "",
                    order: Number(g.order) ?? 0,
                    stage: g.stage ?? "Secondary",
                    description: g.description ?? null,
                    isActive: true,
                } as GradeLevel
                mockCurriculum.gradeLevels.push(newGrade)
                newGrades.push(newGrade)
            }
        }
        return HttpResponse.json({ data: newGrades }, { status: 201 })
    }),
    http.post("/academic-grades/bulk", async ({ request }) => {
        await delay(250)
        const body = (await request.json()) as { grades: CreateGradeLevelPayload[] }
        const newGrades: GradeLevel[] = []
        if (Array.isArray(body?.grades)) {
            for (const g of body.grades) {
                const newGrade = {
                    id: `grd_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
                    name: g.name,
                    shortCode: g.shortCode ?? "",
                    order: Number(g.order) ?? 0,
                    stage: g.stage ?? "Secondary",
                    description: g.description ?? null,
                    isActive: true,
                } as GradeLevel
                mockCurriculum.gradeLevels.push(newGrade)
                newGrades.push(newGrade)
            }
        }
        return HttpResponse.json({ data: newGrades }, { status: 201 })
    }),
    http.put("/api/v1/curriculum/grade-levels/:id", async ({ params, request }) => {
        await delay(250)
        const { id } = params
        const body = (await request.json()) as Partial<CreateGradeLevelPayload>
        const index = mockCurriculum.gradeLevels.findIndex((g) => g.id === id)
        if (index === -1) {
            return HttpResponse.json({ detail: "No se encuentra ese grado académico." }, { status: 404 })
        }
        const current = mockCurriculum.gradeLevels[index]!
        const updated = {
            id: current.id,
            isActive: current.isActive,
            name: body.name ?? current.name,
            shortCode: (body.shortCode ?? current.shortCode) as string,
            order: body.order !== undefined ? Number(body.order) : current.order,
            stage: body.stage ?? current.stage ?? "Secondary",
            description: (body.description ?? current.description) as string | undefined,
        }
        mockCurriculum.gradeLevels[index] = updated
        return HttpResponse.json({ data: updated })
    }),
    http.delete("/api/v1/curriculum/grade-levels/:id", async ({ params }) => {
        await delay(250)
        const { id } = params
        mockCurriculum.gradeLevels = mockCurriculum.gradeLevels.filter((g) => g.id !== id)
        return HttpResponse.json({ success: true })
    }),
    http.delete("/api/v1/academic-grades/:id", async ({ params, request }) => {
        await delay(250)
        const { id } = params
        const url = new URL(request.url)
        const permanent = url.searchParams.get("permanent") === "true"

        if (permanent) {
            mockCurriculum.gradeLevels = mockCurriculum.gradeLevels.filter((g) => g.id !== id)
        } else {
            const grade = mockCurriculum.gradeLevels.find((g) => g.id === id)
            if (grade) {
                grade.isActive = false
            }
        }
        return new HttpResponse(null, { status: 204 })
    }),
    http.put("/api/v1/curriculum/subjects/:id", async ({ params, request }) => {
        await delay(250)
        const { id } = params
        const body = (await request.json()) as UpdateSubjectPayload

        let foundSubject: SubjectItem | null = null
        for (const area of mockCurriculum.areas) {
            const index = (area.subjects || []).findIndex((s) => s.id === id)
            if (index !== -1) {
                const current = area.subjects[index]!
                const matchedGrade = body.academicGradeId !== undefined
                    ? mockCurriculum.gradeLevels.find((g) => g.id === body.academicGradeId)
                    : null

                const updated = {
                    ...current,
                    name: body.name ?? current.name,
                    order: body.order !== undefined ? Number(body.order) : current.order,
                    academicYear: body.academicYear ?? current.academicYear ?? 2026,
                    code: body.code !== undefined ? body.code : current.code,
                    description: body.description !== undefined ? body.description : current.description,
                    academicGradeId: body.academicGradeId !== undefined ? body.academicGradeId : current.academicGradeId,
                    gradeId: body.academicGradeId !== undefined ? body.academicGradeId : current.gradeId,
                    gradeName: matchedGrade ? matchedGrade.name : current.gradeName,
                    weeklyHours: body.weeklyHours !== undefined ? Number(body.weeklyHours) : current.weeklyHours,
                    isActive: body.isActive !== undefined ? Boolean(body.isActive) : current.isActive,
                }
                area.subjects[index] = updated
                foundSubject = {
                    ...updated,
                    curriculumAreaId: area.id,
                }
                break
            }
        }

        if (!foundSubject) {
            return HttpResponse.json({ detail: "Asignatura no encontrada." }, { status: 404 })
        }

        return HttpResponse.json({
            success: true,
            data: foundSubject,
        })
    }),
    http.delete("/api/v1/curriculum/subjects/:id", async ({ params }) => {
        await delay(250)
        const { id } = params

        let deleted = false
        for (const area of mockCurriculum.areas) {
            const prevLen = (area.subjects || []).length
            area.subjects = (area.subjects || []).filter((s) => s.id !== id)
            if (area.subjects.length < prevLen) {
                deleted = true
                break
            }
        }

        if (!deleted) {
            return HttpResponse.json({ detail: "Asignatura no encontrada." }, { status: 404 })
        }

        return new HttpResponse(null, { status: 204 })
    }),
]

