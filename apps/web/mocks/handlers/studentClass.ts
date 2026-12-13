import {
    BatchEnrollStudentsPayload,
    BatchStudentItemDto,
    ClassStudentDto,
    EnrollStudentDto,
    Estudiante,
    StudentResponse,
    UpdateStudentCodeSettingsRequest,
    UpdateStudentPayload,
} from "@/types/student"
import {
    EnrolledCourseStudent,
    EnrollStudentInAcademicYearPayload,
    UpdateCourseGroupPayload,
} from "@/types/academic-hierarchy"
import {
    GenerateRandomGroupsRequest,
    PickGroupStudentRequest,
    RandomGroupDto,
    RouletteRequest,
} from "@/types/classroom-tools"
import { http, HttpResponse, delay } from "msw"

let mockConfiguredPrefix: string = "EST-"
let mockHasConfiguredCode: boolean = false

type MockStudentInfo = Estudiante & Partial<StudentResponse>

type MockStudentInput = BatchStudentItemDto & Partial<EnrollStudentDto> & Partial<Estudiante>

const mockEstudiantes: Estudiante[] = [
    {
        id: "est_1",
        nanoId: "e1a2b3",
        nombre: "Juan",
        apellido: "Pérez",
        codigo: "EST-0001",
        promedio: 4.2,
        asistencia: 92,
        desempeno: "alto",
        estado: "al-dia",
        status: "Active",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-25T10:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_2",
        nanoId: "e4c5d6",
        nombre: "María",
        apellido: "López",
        codigo: "EST-0002",
        promedio: 3.1,
        asistencia: 78,
        desempeno: "basico",
        estado: "al-dia",
        status: "Active",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-20T14:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_3",
        nanoId: "e7e8f9",
        nombre: "Carlos",
        apellido: "Ruiz",
        codigo: "EST-0003",
        promedio: 2.8,
        asistencia: 45,
        desempeno: "bajo",
        estado: "en-riesgo",
        status: "Active",
        claseId: "",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-18T09:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_4",
        nanoId: "e1b2c3",
        nombre: "Valentina",
        apellido: "García",
        codigo: "EST-0004",
        promedio: 4.8,
        asistencia: 98,
        desempeno: "superior",
        estado: "al-dia",
        status: "Active",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-29T16:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_5",
        nanoId: "e4d5e6",
        nombre: "Santiago",
        apellido: "Martínez",
        codigo: "EST-0005",
        promedio: 3.5,
        asistencia: 85,
        desempeno: "basico",
        estado: "al-dia",
        status: "Inactive",
        claseId: "",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-27T11:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_6",
        nanoId: "e7f8g9",
        nombre: "Isabella",
        apellido: "Torres",
        codigo: "EST-0006",
        promedio: 2.5,
        asistencia: 60,
        desempeno: "bajo",
        estado: "en-riesgo",
        status: "Active",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-22T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
]

// ─── Course Groups por Año Lectivo ───────────────────────────────────────────
interface MockCourseGroup {
    id: string
    publicId: string
    name: string
    shortCode?: string | null
    academicYear: number
    academicGradePublicId: string
    academicGradeName: string
    shift?: string | null
    classroom?: string | null
    directorTeacherId?: string | null
    isActive?: boolean
    capacity: number
    enrolledStudentsCount: number
}

const mockCourseGroups: MockCourseGroup[] = [
    // 2025 (histórico)
    { id: "cg_2025_10a", publicId: "cg_2025_10a", name: "10-A", shortCode: "10A", academicYear: 2025, academicGradePublicId: "grd_10", academicGradeName: "Décimo", shift: "Mañana", capacity: 35, enrolledStudentsCount: 30 },
    { id: "cg_2025_10b", publicId: "cg_2025_10b", name: "10-B", shortCode: "10B", academicYear: 2025, academicGradePublicId: "grd_10", academicGradeName: "Décimo", shift: "Mañana", capacity: 35, enrolledStudentsCount: 28 },
    { id: "cg_2025_11a", publicId: "cg_2025_11a", name: "11-A", shortCode: "11A", academicYear: 2025, academicGradePublicId: "grd_11", academicGradeName: "Once", shift: "Mañana", capacity: 35, enrolledStudentsCount: 32 },
    // 2026 (activo)
    { id: "cg_2026_10a", publicId: "cg_2026_10a", name: "10-A", shortCode: "10A", academicYear: 2026, academicGradePublicId: "grd_10", academicGradeName: "Décimo", shift: "Mañana", capacity: 35, enrolledStudentsCount: 4 },
    { id: "cg_2026_10b", publicId: "cg_2026_10b", name: "10-B", shortCode: "10B", academicYear: 2026, academicGradePublicId: "grd_10", academicGradeName: "Décimo", shift: "Tarde", capacity: 35, enrolledStudentsCount: 0 },
    { id: "cg_2026_11a", publicId: "cg_2026_11a", name: "11-A", shortCode: "11A", academicYear: 2026, academicGradePublicId: "grd_11", academicGradeName: "Once", shift: "Mañana", capacity: 35, enrolledStudentsCount: 1 },
    { id: "cg_2026_11b", publicId: "cg_2026_11b", name: "11-B", shortCode: "11B", academicYear: 2026, academicGradePublicId: "grd_11", academicGradeName: "Once", shift: "Tarde", capacity: 35, enrolledStudentsCount: 0 },
    // 2027 (próximo)
    { id: "cg_2027_10a", publicId: "cg_2027_10a", name: "10-A", shortCode: "10A", academicYear: 2027, academicGradePublicId: "grd_10", academicGradeName: "Décimo", shift: "Mañana", capacity: 35, enrolledStudentsCount: 0 },
    { id: "cg_2027_11a", publicId: "cg_2027_11a", name: "11-A", shortCode: "11A", academicYear: 2027, academicGradePublicId: "grd_11", academicGradeName: "Once", shift: "Mañana", capacity: 35, enrolledStudentsCount: 0 },
    { id: "cg_2027_11b", publicId: "cg_2027_11b", name: "11-B", shortCode: "11B", academicYear: 2027, academicGradePublicId: "grd_11", academicGradeName: "Once", shift: "Tarde", capacity: 35, enrolledStudentsCount: 0 },
]

// ─── Matrículas por Estudiante y Año Lectivo ─────────────────────────────────
// Estructura: { [studentId: string]: { [academicYear: number]: { courseGroupId, courseName, gradeName } } }
interface YearEnrollment {
    courseGroupId: string
    courseName: string
    gradeName: string
    enrollmentDate: string
    enrollmentNumber?: string | null
}
const studentYearEnrollments: Record<string, Record<number, YearEnrollment>> = {
    est_1: {
        2025: { courseGroupId: "cg_2025_10a", courseName: "10-A", gradeName: "Décimo", enrollmentDate: "2025-01-20", enrollmentNumber: "MAT-2025-001" },
        2026: { courseGroupId: "cg_2026_10a", courseName: "10-A", gradeName: "Décimo", enrollmentDate: "2026-01-20", enrollmentNumber: "MAT-2026-001" },
    },
    est_2: {
        2025: { courseGroupId: "cg_2025_10b", courseName: "10-B", gradeName: "Décimo", enrollmentDate: "2025-01-20", enrollmentNumber: "MAT-2025-002" },
        2026: { courseGroupId: "cg_2026_10a", courseName: "10-A", gradeName: "Décimo", enrollmentDate: "2026-01-20", enrollmentNumber: "MAT-2026-002" },
    },
    est_3: {
        2025: { courseGroupId: "cg_2025_11a", courseName: "11-A", gradeName: "Once", enrollmentDate: "2025-01-20", enrollmentNumber: "MAT-2025-003" },
        // Sin matrícula 2026 — pendiente
    },
    est_4: {
        2026: { courseGroupId: "cg_2026_10a", courseName: "10-A", gradeName: "Décimo", enrollmentDate: "2026-01-20", enrollmentNumber: "MAT-2026-004" },
    },
    est_6: {
        2026: { courseGroupId: "cg_2026_11a", courseName: "11-A", gradeName: "Once", enrollmentDate: "2026-01-20", enrollmentNumber: "MAT-2026-006" },
    },
}

function computeNextStudentCode(prefix?: string): { nextNumber: number; nextStudentCode: string } {
    const cleanPrefix = (prefix || mockConfiguredPrefix || "EST-").trim()
    let maxNum = 0
    const escapedPrefix = cleanPrefix.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")
    const regex = new RegExp(`^${escapedPrefix}(\\d+)$`, "i")
    for (const s of mockEstudiantes) {
        const code = s.codigo || (s as MockStudentInfo).studentCode
        if (!code) continue
        const match = String(code).trim().match(regex)
        if (match && match[1]) {
            const num = parseInt(match[1], 10)
            if (!isNaN(num) && num > maxNum) {
                maxNum = num
            }
        }
    }
    const nextNumber = maxNum > 0 ? maxNum + 1 : (mockEstudiantes.length + 1)
    const nextStudentCode = `${cleanPrefix}${String(nextNumber).padStart(4, "0")}`
    return { nextNumber, nextStudentCode }
}

// ─── Calificaciones registradas por estudiante y periodo en la clase ──────────
const mockPeriodGrades: Record<string, Record<string, { finalGrade: number; asistencia?: number }>> = {
    est_1: {
        per_1: { finalGrade: 4.4, asistencia: 95 },
        per_2: { finalGrade: 4.2, asistencia: 90 },
        per_3: { finalGrade: 4.6, asistencia: 94 },
        per_4: { finalGrade: 0, asistencia: 0 },
    },
    est_2: {
        per_1: { finalGrade: 3.5, asistencia: 85 },
        per_2: { finalGrade: 3.2, asistencia: 80 },
        per_3: { finalGrade: 3.6, asistencia: 82 },
        per_4: { finalGrade: 0, asistencia: 0 },
    },
    est_3: {
        per_1: { finalGrade: 2.8, asistencia: 70 },
        per_2: { finalGrade: 2.9, asistencia: 75 },
        per_3: { finalGrade: 0, asistencia: 0 },
    },
    est_4: {
        per_1: { finalGrade: 4.9, asistencia: 98 },
        per_2: { finalGrade: 4.7, asistencia: 95 },
        per_3: { finalGrade: 5.0, asistencia: 100 },
    },
    est_5: {
        per_1: { finalGrade: 3.8, asistencia: 88 },
        per_2: { finalGrade: 3.6, asistencia: 85 },
        per_3: { finalGrade: 4.1, asistencia: 90 },
    },
    est_6: {
        per_1: { finalGrade: 2.6, asistencia: 65 },
        per_2: { finalGrade: 2.4, asistencia: 60 },
        per_3: { finalGrade: 0, asistencia: 0 },
    },
}

function getStudentPeriodGrade(
    studentId: string,
    periodId?: string | null,
    fallbackAverage?: number
): { finalGrade: number; asistencia?: number } {
    const studentGrades = mockPeriodGrades[studentId]

    // Si no se pide un periodo específico o se pide "all", retornar promedio anual / general
    if (!periodId || periodId === "all") {
        if (!studentGrades) {
            return { finalGrade: fallbackAverage ?? 0 }
        }
        const entries = Object.values(studentGrades).filter((g) => g.finalGrade > 0)
        if (entries.length === 0) {
            return { finalGrade: fallbackAverage ?? 0 }
        }
        const total = entries.reduce((sum, g) => sum + g.finalGrade, 0)
        return { finalGrade: Number((total / entries.length).toFixed(1)) }
    }

    if (!studentGrades) {
        return { finalGrade: 0 }
    }

    // Coincidencia directa con el ID de periodo (ej. "per_1")
    if (studentGrades[periodId] !== undefined) {
        return studentGrades[periodId]
    }

    // Mapeo flexible de ID de periodo (ej. "p_0" -> "per_1", "periodo-1" -> "per_1")
    const match = periodId.match(/\d+/)
    if (match) {
        const num = parseInt(match[0], 10)
        const candidates = [`per_${num}`, `per_${num + 1}`, `period-${num}`, `period-${num + 1}`]
        for (const cand of candidates) {
            if (studentGrades[cand] !== undefined) {
                return studentGrades[cand]
            }
        }
    }

    // Si el estudiante no tiene calificación registrada en este periodo, traer 0
    return { finalGrade: 0 }
}

function getDesempenoFromGrade(grade: number): "superior" | "alto" | "basico" | "bajo" {
    if (grade >= 4.6) return "superior"
    if (grade >= 4.0) return "alto"
    if (grade >= 3.0) return "basico"
    return "bajo"
}

export const estudiantesHandlers = [
    // ─── Course Groups / Salones por Año Lectivo ──────────────────────────────
    http.get("/api/v1/course-groups", async ({ request }) => {
        await delay(200)
        const url = new URL(request.url)
        const yearParam = url.searchParams.get("academicYear")
        const year = yearParam ? parseInt(yearParam, 10) : 2026
        const groups = mockCourseGroups.filter((g) => g.academicYear === year)
        return HttpResponse.json({ data: groups, success: true })
    }),

    http.get("/course-groups", async ({ request }) => {
        await delay(200)
        const url = new URL(request.url)
        const yearParam = url.searchParams.get("academicYear")
        const year = yearParam ? parseInt(yearParam, 10) : 2026
        const groups = mockCourseGroups.filter((g) => g.academicYear === year)
        return HttpResponse.json({ data: groups, success: true })
    }),

    http.get("/api/v1/course-groups/:id", async ({ params }) => {
        await delay(200)
        const { id } = params
        const course = mockCourseGroups.find((c) => c.publicId === id || c.id === id)
        if (!course) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }

        const enrolledStudents: EnrolledCourseStudent[] = []
        for (const [studentId, yearMap] of Object.entries(studentYearEnrollments)) {
            const enroll = yearMap[course.academicYear]
            if (enroll && (enroll.courseGroupId === course.publicId || enroll.courseGroupId === course.id)) {
                const student = mockEstudiantes.find((s) => (s.id || s.nanoId) === studentId)
                if (student) {
                    const studentInfo = student as MockStudentInfo
                    enrolledStudents.push({
                        studentPublicId: student.id || student.nanoId,
                        firstName: studentInfo.firstName || student.nombre || "",
                        lastName: studentInfo.lastName || student.apellido || "",
                        fullName: studentInfo.fullName || `${studentInfo.firstName || student.nombre || ""} ${studentInfo.lastName || student.apellido || ""}`.trim(),
                        studentCode: studentInfo.studentCode || student.codigo || "EST-2026-001",
                        email: student.email || null,
                        enrollmentPublicId: `enr_${student.id || student.nanoId}`,
                        enrollmentDate: enroll.enrollmentDate || "2026-02-01",
                        enrollmentNumber: enroll.enrollmentNumber || `MAT-${course.academicYear}-001`,
                        status: "Active",
                        observations: null,
                    })
                }
            }
        }

        return HttpResponse.json({
            success: true,
            data: {
                id: course.id,
                academicGradeId: course.academicGradePublicId,
                academicGradeName: course.academicGradeName,
                academicYear: course.academicYear,
                name: course.name,
                shortCode: course.shortCode || null,
                shift: course.shift || "Mañana",
                classroom: course.classroom || "Salón 101",
                capacity: course.capacity || 35,
                enrolledStudentsCount: enrolledStudents.length,
                enrolledStudents,
            },
        })
    }),

    http.get("/course-groups/:id", async ({ params }) => {
        await delay(200)
        const { id } = params
        const course = mockCourseGroups.find((c) => c.publicId === id || c.id === id)
        if (!course) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }

        const enrolledStudents: EnrolledCourseStudent[] = []
        for (const [studentId, yearMap] of Object.entries(studentYearEnrollments)) {
            const enroll = yearMap[course.academicYear]
            if (enroll && (enroll.courseGroupId === course.publicId || enroll.courseGroupId === course.id)) {
                const student = mockEstudiantes.find((s) => (s.id || s.nanoId) === studentId)
                if (student) {
                    const studentInfo = student as MockStudentInfo
                    enrolledStudents.push({
                        studentPublicId: student.id || student.nanoId,
                        firstName: studentInfo.firstName || student.nombre || "",
                        lastName: studentInfo.lastName || student.apellido || "",
                        fullName: studentInfo.fullName || `${studentInfo.firstName || student.nombre || ""} ${studentInfo.lastName || student.apellido || ""}`.trim(),
                        studentCode: studentInfo.studentCode || student.codigo || "EST-2026-001",
                        email: student.email || null,
                        enrollmentPublicId: `enr_${student.id || student.nanoId}`,
                        enrollmentDate: enroll.enrollmentDate || "2026-02-01",
                        enrollmentNumber: enroll.enrollmentNumber || `MAT-${course.academicYear}-001`,
                        status: "Active",
                        observations: null,
                    })
                }
            }
        }

        return HttpResponse.json({
            success: true,
            data: {
                id: course.id,
                academicGradeId: course.academicGradePublicId,
                academicGradeName: course.academicGradeName,
                academicYear: course.academicYear,
                name: course.name,
                shortCode: course.shortCode || null,
                shift: course.shift || "Mañana",
                classroom: course.classroom || "Salón 101",
                capacity: course.capacity || 35,
                enrolledStudentsCount: enrolledStudents.length,
                enrolledStudents,
            },
        })
    }),

    http.put("/api/v1/course-groups/:id", async ({ params, request }) => {
        await delay(200)
        const { id } = params
        const body = (await request.json()) as UpdateCourseGroupPayload
        const course = mockCourseGroups.find((c) => c.publicId === id || c.id === id)
        if (!course) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }
        if (body.name !== undefined) course.name = body.name
        if (body.shortCode !== undefined) course.shortCode = body.shortCode
        if (body.shift !== undefined) course.shift = body.shift
        if (body.classroom !== undefined) course.classroom = body.classroom
        if (body.directorTeacherId !== undefined) course.directorTeacherId = body.directorTeacherId
        if (body.capacity !== undefined) course.capacity = Number(body.capacity)
        if (body.isActive !== undefined) course.isActive = Boolean(body.isActive)

        return HttpResponse.json({ success: true, data: course })
    }),

    http.put("/course-groups/:id", async ({ params, request }) => {
        await delay(200)
        const { id } = params
        const body = (await request.json()) as UpdateCourseGroupPayload
        const course = mockCourseGroups.find((c) => c.publicId === id || c.id === id)
        if (!course) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }
        if (body.name !== undefined) course.name = body.name
        if (body.shortCode !== undefined) course.shortCode = body.shortCode
        if (body.shift !== undefined) course.shift = body.shift
        if (body.classroom !== undefined) course.classroom = body.classroom
        if (body.directorTeacherId !== undefined) course.directorTeacherId = body.directorTeacherId
        if (body.capacity !== undefined) course.capacity = Number(body.capacity)
        if (body.isActive !== undefined) course.isActive = Boolean(body.isActive)

        return HttpResponse.json({ success: true, data: course })
    }),

    http.delete("/api/v1/course-groups/:id", async ({ params, request }) => {
        await delay(200)
        const { id } = params
        const url = new URL(request.url)
        const permanent = url.searchParams.get("permanent") === "true"

        const courseIndex = mockCourseGroups.findIndex((c) => c.publicId === id || c.id === id)
        if (courseIndex === -1) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }
        const course = mockCourseGroups[courseIndex]!
        if (permanent && (course.enrolledStudentsCount ?? 0) > 0) {
            return HttpResponse.json(
                { detail: "Cannot permanently delete a course group that has enrolled students. Deactivate it instead." },
                { status: 409 }
            )
        }
        if (permanent) {
            mockCourseGroups.splice(courseIndex, 1)
        } else {
            course.isActive = false
        }
        return new HttpResponse(null, { status: 204 })
    }),

    http.delete("/course-groups/:id", async ({ params, request }) => {
        await delay(200)
        const { id } = params
        const url = new URL(request.url)
        const permanent = url.searchParams.get("permanent") === "true"

        const courseIndex = mockCourseGroups.findIndex((c) => c.publicId === id || c.id === id)
        if (courseIndex === -1) {
            return HttpResponse.json({ detail: "Curso o grupo no encontrado." }, { status: 404 })
        }
        const course = mockCourseGroups[courseIndex]!
        if (permanent && (course.enrolledStudentsCount ?? 0) > 0) {
            return HttpResponse.json(
                { detail: "Cannot permanently delete a course group that has enrolled students. Deactivate it instead." },
                { status: 409 }
            )
        }
        if (permanent) {
            mockCourseGroups.splice(courseIndex, 1)
        } else {
            course.isActive = false
        }
        return new HttpResponse(null, { status: 204 })
    }),

    http.get("/api/v1/classes/:classId/students", async ({ params, request }) => {
        await delay(300)
        const { classId } = params
        const url = new URL(request.url)
        const periodId = url.searchParams.get("periodId")

        const items = mockEstudiantes
            .filter((e) => e.claseId === classId || classId === "zaqfj0egjj466x15j72hr" || classId === "cls_1")
            .map((e) => {
                const studentId = e.id || e.nanoId
                const gradeInfo = getStudentPeriodGrade(studentId, periodId, e.promedio ?? 0)
                const finalGrade = gradeInfo.finalGrade
                const desempeno = getDesempenoFromGrade(finalGrade)
                const asistencia = gradeInfo.asistencia !== undefined ? gradeInfo.asistencia : (e.asistencia ?? 0)

                return {
                    studentId,
                    firstName: e.nombre,
                    lastName: e.apellido,
                    fullName: `${e.nombre} ${e.apellido}`,
                    studentCode: e.codigo || null,
                    email: e.email || null,
                    status: e.status || "Active",
                    classObservations: e.generalObservations || e.classObservations || null,
                    enrolledAtUtc: e.creadoEn || new Date().toISOString(),
                    promedio: finalGrade,
                    finalGrade: finalGrade,
                    isPassing: finalGrade >= 3.0,
                    performanceLevel: desempeno === "superior" ? "Superior" : desempeno === "alto" ? "Alto" : desempeno === "basico" ? "Básico" : "Bajo",
                    periodId: periodId || null,
                    asistencia,
                    desempeno,
                    documentType: e.documentType ?? null,
                    documentNumber: e.documentNumber || null,
                    guardianName: e.guardianName || null,
                    guardianPhone: e.guardianPhone || null,
                }
            })
        return HttpResponse.json({ data: items, items })
    }),

    http.get("/classes/:classId/students", async ({ params, request }) => {
        await delay(300)
        const { classId } = params
        const url = new URL(request.url)
        const periodId = url.searchParams.get("periodId")

        const items = mockEstudiantes
            .filter((e) => e.claseId === classId || classId === "zaqfj0egjj466x15j72hr" || classId === "cls_1")
            .map((e) => {
                const studentId = e.id || e.nanoId
                const gradeInfo = getStudentPeriodGrade(studentId, periodId, e.promedio ?? 0)
                const finalGrade = gradeInfo.finalGrade
                const desempeno = getDesempenoFromGrade(finalGrade)
                const asistencia = gradeInfo.asistencia !== undefined ? gradeInfo.asistencia : (e.asistencia ?? 0)

                return {
                    studentId,
                    firstName: e.nombre,
                    lastName: e.apellido,
                    fullName: `${e.nombre} ${e.apellido}`,
                    studentCode: e.codigo || null,
                    email: e.email || null,
                    status: e.status || "Active",
                    classObservations: e.generalObservations || e.classObservations || null,
                    enrolledAtUtc: e.creadoEn || new Date().toISOString(),
                    promedio: finalGrade,
                    finalGrade: finalGrade,
                    isPassing: finalGrade >= 3.0,
                    performanceLevel: desempeno === "superior" ? "Superior" : desempeno === "alto" ? "Alto" : desempeno === "basico" ? "Básico" : "Bajo",
                    periodId: periodId || null,
                    asistencia,
                    desempeno,
                    documentType: e.documentType ?? null,
                    documentNumber: e.documentNumber || null,
                    guardianName: e.guardianName || null,
                    guardianPhone: e.guardianPhone || null,
                }
            })
        return HttpResponse.json({ data: items, items })
    }),

    http.post("/api/v1/classes/:classId/students/batch", async ({ params, request }) => {
        await delay(500)
        const { classId } = params
        const body = (await request.json()) as BatchEnrollStudentsPayload | MockStudentInput[]
        const rawStudents: MockStudentInput[] = Array.isArray(body) ? body : (body.students || [])

        const created: ClassStudentDto[] = rawStudents.map((s, idx) => {
            const newId = `std_${Date.now().toString(36)}_${idx}`
            const firstName = s.newStudentFirstName || s.firstName || s.nombre || "Estudiante"
            const lastName = s.newStudentLastName || s.lastName || s.apellido || ""
            const est: Estudiante = {
                id: newId,
                nanoId: newId,
                nombre: firstName,
                apellido: lastName,
                codigo: s.newStudentCode || s.studentCode || s.codigo || null,
                promedio: 4.0,
                asistencia: 100,
                desempeno: "alto",
                estado: "al-dia",
                status: "Active",
                claseId: classId as string,
                creadoEn: new Date().toISOString(),
                modificadoEn: new Date().toISOString(),
                creadoPor: "usr_me",
            }
            mockEstudiantes.unshift(est)
            return {
                studentId: newId,
                firstName: est.nombre,
                lastName: est.apellido,
                fullName: `${est.nombre} ${est.apellido}`,
                studentCode: est.codigo,
                email: s.newStudentEmail || s.email || null,
                status: "Active",
                classObservations: s.classObservations || null,
                enrolledAtUtc: est.creadoEn,
            }
        })

        return HttpResponse.json({ data: created, success: true })
    }),

    http.post("/classes/:classId/students/batch", async ({ params, request }) => {
        await delay(500)
        const { classId } = params
        const body = (await request.json()) as BatchEnrollStudentsPayload | MockStudentInput[]
        const rawStudents: MockStudentInput[] = Array.isArray(body) ? body : (body.students || [])

        const created: ClassStudentDto[] = rawStudents.map((s, idx) => {
            const newId = `std_${Date.now().toString(36)}_${idx}`
            const firstName = s.newStudentFirstName || s.firstName || s.nombre || "Estudiante"
            const lastName = s.newStudentLastName || s.lastName || s.apellido || ""
            const est: Estudiante = {
                id: newId,
                nanoId: newId,
                nombre: firstName,
                apellido: lastName,
                codigo: s.newStudentCode || s.studentCode || s.codigo || null,
                promedio: 4.0,
                asistencia: 100,
                desempeno: "alto",
                estado: "al-dia",
                status: "Active",
                claseId: classId as string,
                creadoEn: new Date().toISOString(),
                modificadoEn: new Date().toISOString(),
                creadoPor: "usr_me",
            }
            mockEstudiantes.unshift(est)
            return {
                studentId: newId,
                firstName: est.nombre,
                lastName: est.apellido,
                fullName: `${est.nombre} ${est.apellido}`,
                studentCode: est.codigo,
                email: s.newStudentEmail || s.email || null,
                status: "Active",
                classObservations: s.classObservations || null,
                enrolledAtUtc: est.creadoEn,
            }
        })

        return HttpResponse.json({ data: created, success: true })
    }),

    http.post("/api/v1/classes/:classId/students", async ({ params, request }) => {
        await delay(500)
        const { classId } = params
        const body = (await request.json()) as BatchEnrollStudentsPayload | MockStudentInput[]
        const rawStudents: MockStudentInput[] = Array.isArray(body) ? body : (body.students || [])

        const created: ClassStudentDto[] = rawStudents.map((s, idx) => {
            const newId = `std_${Date.now().toString(36)}_${idx}`
            const est: Estudiante = {
                id: newId,
                nanoId: newId,
                nombre: s.newStudentFirstName || s.firstName || s.nombre || "Estudiante",
                apellido: s.newStudentLastName || s.lastName || s.apellido || "",
                codigo: s.newStudentCode || s.studentCode || s.codigo || null,
                promedio: 4.0,
                asistencia: 100,
                desempeno: "alto",
                estado: "al-dia",
                status: "Active",
                claseId: classId as string,
                creadoEn: new Date().toISOString(),
                modificadoEn: new Date().toISOString(),
                creadoPor: "usr_me",
            }
            mockEstudiantes.unshift(est)
            return {
                studentId: newId,
                firstName: est.nombre,
                lastName: est.apellido,
                fullName: `${est.nombre} ${est.apellido}`,
                studentCode: est.codigo,
                email: s.newStudentEmail || s.email || null,
                status: "Active",
                classObservations: null,
                enrolledAtUtc: est.creadoEn,
            }
        })

        return HttpResponse.json({ data: created, success: true })
    }),

    http.get("/api/clases/:claseId/estudiantes", async ({ params }) => {
        await delay(400)
        const { claseId } = params
        const items = mockEstudiantes.filter((e) => e.claseId === claseId)
        return HttpResponse.json({ items })
    }),

    http.get("/api/clases/:claseId/estudiantes/:estudianteId", async ({ params }) => {
        await delay(300)
        const { estudianteId } = params
        const estudiante = mockEstudiantes.find((e) => e.nanoId === estudianteId)
        if (!estudiante) return HttpResponse.json({ message: "Estudiante no encontrado" }, { status: 404 })
        return HttpResponse.json(estudiante)
    }),

    http.post("/api/v1/students", async ({ request }) => {
        await delay(300)
        const body = (await request.json()) as UpdateStudentPayload & {
            classId?: string
            courseGroupPublicId?: string
            courseGroupId?: string
            academicYear?: number
            enrollmentNumber?: string
            enrollmentDate?: string
        }
        const rawCode = body.studentCode && String(body.studentCode).trim()
        if (rawCode) {
            const conflict = mockEstudiantes.some(
                (s) => s.codigo?.trim().toUpperCase() === rawCode.toUpperCase()
            )
            if (conflict) {
                return HttpResponse.json(
                    {
                        status: 409,
                        title: "Conflict",
                        detail: `A student with code '${rawCode}' already exists in this workspace.`,
                    },
                    { status: 409 }
                )
            }
        }

        const newId = `std_${Date.now().toString(36)}`
        const { nextStudentCode: autoCode } = computeNextStudentCode(mockConfiguredPrefix)
        const studentCode = rawCode ? rawCode.toUpperCase() : autoCode

        const created = {
            id: newId,
            nanoId: newId,
            studentId: newId,
            workspaceId: "ws_default",
            firstName: body.firstName || "Estudiante",
            lastName: body.lastName || "",
            nombre: body.firstName || "Estudiante",
            apellido: body.lastName || "",
            fullName: `${body.firstName || ""} ${body.lastName || ""}`.trim(),
            codigo: studentCode,
            studentCode: studentCode,
            email: body.email || null,
            documentType: body.documentType ?? 0,
            documentNumber: body.documentNumber || null,
            documentIssueLocation: body.documentIssueLocation || null,
            documentIssueDate: body.documentIssueDate || null,
            birthDate: body.birthDate || null,
            birthLocation: body.birthLocation || null,
            gender: body.gender || null,
            nationality: body.nationality || null,
            bloodType: body.bloodType || null,
            rhFactor: body.rhFactor || null,
            address: body.address || null,
            city: body.city || null,
            neighborhood: body.neighborhood || null,
            stratum: body.stratum ?? null,
            residenceZone: body.residenceZone || null,
            guardianName: body.guardianName || null,
            guardianEmail: body.guardianEmail || null,
            guardianPhone: body.guardianPhone || null,
            guardianRelationship: body.guardianRelationship || null,
            emergencyContactName: body.emergencyContactName || null,
            emergencyContactPhone: body.emergencyContactPhone || null,
            medicalNotes: body.medicalNotes || null,
            generalObservations: body.generalObservations || null,
            isActive: true,
            status: "Active",
            promedio: 0,
            asistencia: 100,
            desempeno: "alto",
            estado: "al-dia",
            claseId: body.classId || "",
            createdAtUtc: new Date().toISOString(),
            lastModifiedAtUtc: new Date().toISOString(),
            creadoEn: new Date().toISOString(),
            modificadoEn: new Date().toISOString(),
            creadoPor: "usr_current",
        }

        mockEstudiantes.push(created as any)

        const courseGroupId = body.courseGroupPublicId || body.courseGroupId
        if (courseGroupId) {
            const course = mockCourseGroups.find((c) => c.publicId === courseGroupId || c.id === courseGroupId)
            const year = body.academicYear || 2026
            if (!studentYearEnrollments[newId]) {
                studentYearEnrollments[newId] = {}
            }
            studentYearEnrollments[newId][year] = {
                courseGroupId: courseGroupId,
                courseName: course?.name || "Curso",
                gradeName: course?.academicGradeName || "Grado",
                enrollmentNumber: body.enrollmentNumber || `MAT-${year}-${String(mockEstudiantes.length).padStart(3, "0")}`,
                enrollmentDate: (body.enrollmentDate || new Date().toISOString().split("T")[0]) as string,
            }
            if (course) {
                course.enrolledStudentsCount = (course.enrolledStudentsCount || 0) + 1
            }
        }

        return HttpResponse.json({ data: created, success: true }, { status: 201 })
    }),

    http.post("/students", async ({ request }) => {
        await delay(300)
        const body = (await request.json()) as UpdateStudentPayload & {
            classId?: string
            courseGroupPublicId?: string
            courseGroupId?: string
            academicYear?: number
            enrollmentNumber?: string
            enrollmentDate?: string
        }
        const rawCode = body.studentCode && String(body.studentCode).trim()
        if (rawCode) {
            const conflict = mockEstudiantes.some(
                (s) => s.codigo?.trim().toUpperCase() === rawCode.toUpperCase()
            )
            if (conflict) {
                return HttpResponse.json(
                    {
                        status: 409,
                        title: "Conflict",
                        detail: `A student with code '${rawCode}' already exists in this workspace.`,
                    },
                    { status: 409 }
                )
            }
        }

        const newId = `std_${Date.now().toString(36)}`
        const { nextStudentCode: autoCode } = computeNextStudentCode(mockConfiguredPrefix)
        const studentCode = rawCode ? rawCode.toUpperCase() : autoCode

        const created = {
            id: newId,
            nanoId: newId,
            studentId: newId,
            workspaceId: "ws_default",
            firstName: body.firstName || "Estudiante",
            lastName: body.lastName || "",
            nombre: body.firstName || "Estudiante",
            apellido: body.lastName || "",
            fullName: `${body.firstName || ""} ${body.lastName || ""}`.trim(),
            codigo: studentCode,
            studentCode: studentCode,
            email: body.email || null,
            documentType: body.documentType ?? 0,
            documentNumber: body.documentNumber || null,
            documentIssueLocation: body.documentIssueLocation || null,
            documentIssueDate: body.documentIssueDate || null,
            birthDate: body.birthDate || null,
            birthLocation: body.birthLocation || null,
            gender: body.gender || null,
            nationality: body.nationality || null,
            bloodType: body.bloodType || null,
            rhFactor: body.rhFactor || null,
            address: body.address || null,
            city: body.city || null,
            neighborhood: body.neighborhood || null,
            stratum: body.stratum ?? null,
            residenceZone: body.residenceZone || null,
            guardianName: body.guardianName || null,
            guardianEmail: body.guardianEmail || null,
            guardianPhone: body.guardianPhone || null,
            guardianRelationship: body.guardianRelationship || null,
            guardianDocumentType: body.guardianDocumentType || null,
            guardianDocumentNumber: body.guardianDocumentNumber || null,
            guardianAddress: body.guardianAddress || null,
            guardianOccupation: body.guardianOccupation || null,
            fatherName: body.fatherName || null,
            fatherPhone: body.fatherPhone || null,
            fatherEmail: body.fatherEmail || null,
            motherName: body.motherName || null,
            motherPhone: body.motherPhone || null,
            motherEmail: body.motherEmail || null,
            emergencyContactName: body.emergencyContactName || null,
            emergencyContactPhone: body.emergencyContactPhone || null,
            emergencyContactRelationship: body.emergencyContactRelationship || null,
            medicalNotes: body.medicalNotes || null,
            generalObservations: body.generalObservations || null,
            healthProvider: body.healthProvider || null,
            healthAffiliationRegime: body.healthAffiliationRegime || null,
            disabilityType: body.disabilityType || null,
            hasPiar: body.hasPiar ?? false,
            simatCode: body.simatCode || null,
            promedio: 0,
            asistencia: 100,
            desempeno: "alto",
            estado: "al-dia",
            status: "Active",
            isActive: true,
            createdAtUtc: new Date().toISOString(),
            modificadoEn: new Date().toISOString(),
            creadoEn: new Date().toISOString(),
            lastModifiedAtUtc: new Date().toISOString(),
            creadoPor: "usr_current",
        }

        mockEstudiantes.push(created as any)

        const courseGroupId = body.courseGroupPublicId || body.courseGroupId
        if (courseGroupId) {
            const course = mockCourseGroups.find((c) => c.publicId === courseGroupId || c.id === courseGroupId)
            const year = body.academicYear || 2026
            if (!studentYearEnrollments[newId]) {
                studentYearEnrollments[newId] = {}
            }
            studentYearEnrollments[newId][year] = {
                courseGroupId: courseGroupId,
                courseName: course?.name || "Curso",
                gradeName: course?.academicGradeName || "Grado",
                enrollmentNumber: body.enrollmentNumber || `MAT-${year}-${String(mockEstudiantes.length).padStart(3, "0")}`,
                enrollmentDate: (body.enrollmentDate || new Date().toISOString().split("T")[0]) as string,
            }
            if (course) {
                course.enrolledStudentsCount = (course.enrolledStudentsCount || 0) + 1
            }
        }

        return HttpResponse.json({ data: created, success: true }, { status: 201 })
    }),

    // --- Consulta de Próximo Código Correlativo y Configuración de Series ---
    http.get("/api/v1/students/next-code", async ({ request }) => {
        await delay(100)
        const url = new URL(request.url)
        const queryPrefix = url.searchParams.get("prefix")
        const activePrefix = queryPrefix || mockConfiguredPrefix || "EST-"
        const { nextNumber, nextStudentCode } = computeNextStudentCode(activePrefix)
        return HttpResponse.json({
            data: {
                nextStudentCode,
                prefix: activePrefix,
                nextNumber,
                totalStudents: mockEstudiantes.length,
                hasConfiguredCode: mockHasConfiguredCode,
            },
            success: true,
        })
    }),

    http.get("/students/next-code", async ({ request }) => {
        await delay(100)
        const url = new URL(request.url)
        const queryPrefix = url.searchParams.get("prefix")
        const activePrefix = queryPrefix || mockConfiguredPrefix || "EST-"
        const { nextNumber, nextStudentCode } = computeNextStudentCode(activePrefix)
        return HttpResponse.json({
            data: {
                nextStudentCode,
                prefix: activePrefix,
                nextNumber,
                totalStudents: mockEstudiantes.length,
                hasConfiguredCode: mockHasConfiguredCode,
            },
            success: true,
        })
    }),

    http.put("/api/v1/students/code-settings", async ({ request }) => {
        await delay(150)
        const body = (await request.json()) as UpdateStudentCodeSettingsRequest
        const newPrefix = (body.prefix || "EST-").trim()
        mockConfiguredPrefix = newPrefix
        mockHasConfiguredCode = true
        const { nextNumber, nextStudentCode } = computeNextStudentCode(newPrefix)
        return HttpResponse.json({
            data: {
                nextStudentCode,
                prefix: newPrefix,
                nextNumber,
                totalStudents: mockEstudiantes.length,
                hasConfiguredCode: true,
            },
            success: true,
        })
    }),

    http.put("/students/code-settings", async ({ request }) => {
        await delay(150)
        const body = (await request.json()) as UpdateStudentCodeSettingsRequest
        const newPrefix = (body.prefix || "EST-").trim()
        mockConfiguredPrefix = newPrefix
        mockHasConfiguredCode = true
        const { nextNumber, nextStudentCode } = computeNextStudentCode(newPrefix)
        return HttpResponse.json({
            data: {
                nextStudentCode,
                prefix: newPrefix,
                nextNumber,
                totalStudents: mockEstudiantes.length,
                hasConfiguredCode: true,
            },
            success: true,
        })
    }),

    // --- Directorio Central de Estudiantes (GET) ---
    http.get("/api/v1/students", async ({ request }) => {
        await delay(300)
        const url = new URL(request.url)
        const search = (url.searchParams.get("search") || "").toLowerCase().trim()
        const activeOnly = url.searchParams.get("activeOnly") === "true"
        const pageParam = url.searchParams.get("page") || url.searchParams.get("pageNumber")
        const pageSizeParam = url.searchParams.get("pageSize")
        const sortBy = url.searchParams.get("sortBy") || "code"
        const sortDirection = url.searchParams.get("sortDirection") || "asc"
        const yearParam = url.searchParams.get("academicYear")
        const academicYear = yearParam ? parseInt(yearParam, 10) : 2026

        let list = mockEstudiantes.map((e) => {
            const studentId = e.id || e.nanoId
            // Buscar matrícula en el año lectivo solicitado
            const yearEnrollment = studentYearEnrollments[studentId]?.[academicYear]
            return {
                id: studentId,
                firstName: (e as any).firstName || e.nombre || "",
                lastName: (e as any).lastName || e.apellido || "",
                fullName: (e as any).fullName || `${(e as any).firstName || e.nombre || ""} ${(e as any).lastName || e.apellido || ""}`.trim(),
                studentCode: (e as any).studentCode || e.codigo || null,
                documentType: e.documentType ?? "TarjetaIdentidad",
                documentNumber: e.documentNumber || null,
                birthDate: e.birthDate || null,
                gender: e.gender || null,
                email: e.email || null,
                address: e.address || null,
                city: e.city || null,
                guardianName: e.guardianName || null,
                guardianPhone: e.guardianPhone || null,
                guardianEmail: e.guardianEmail || null,
                guardianRelationship: e.guardianRelationship || null,
                emergencyContactName: e.emergencyContactName || null,
                emergencyContactPhone: e.emergencyContactPhone || null,
                medicalNotes: e.medicalNotes || null,
                bloodType: e.bloodType || null,
                generalObservations: e.generalObservations || null,
                isActive: e.isActive ?? (e.status !== "Inactive"),
                profilePictureUrl: e.profilePictureUrl || null,
                currentCourseId: yearEnrollment?.courseGroupId ?? null,
                currentCourseName: yearEnrollment?.courseName ?? null,
                currentGradeName: yearEnrollment?.gradeName ?? null,
                enrollmentNumber: yearEnrollment?.enrollmentNumber ?? null,
                enrollmentDate: yearEnrollment?.enrollmentDate ?? null,
            }
        })

        if (activeOnly) {
            list = list.filter((s) => s.isActive !== false)
        }
        if (search) {
            list = list.filter((s) =>
                s.fullName.toLowerCase().includes(search) ||
                (s.studentCode && s.studentCode.toLowerCase().includes(search)) ||
                (s.documentNumber && s.documentNumber.includes(search))
            )
        }

        // Ordenamiento soportado
        list.sort((a, b) => {
            let comparison = 0
            if (sortBy === "code") {
                const codeA = a.studentCode || ""
                const codeB = b.studentCode || ""
                comparison = codeA.localeCompare(codeB, undefined, { numeric: true })
            } else {
                comparison = a.fullName.localeCompare(b.fullName)
            }
            return sortDirection === "desc" ? -comparison : comparison
        })

        const totalCount = list.length
        const isPaged = pageParam !== null || pageSizeParam !== null
        const pageNumber = Math.max(1, parseInt(pageParam || "1", 10) || 1)
        const pageSize = pageSizeParam
            ? Math.min(200, Math.max(1, parseInt(pageSizeParam, 10) || 20))
            : (isPaged ? 20 : Math.max(1, totalCount))
        const totalPages = pageSize > 0 ? Math.ceil(totalCount / pageSize) : 0
        const items = isPaged ? list.slice((pageNumber - 1) * pageSize, pageNumber * pageSize) : list
        const nextNumber = mockEstudiantes.length + 1
        const prefix = mockConfiguredPrefix || "EST-"
        const nextStudentCode = `${prefix}${String(nextNumber).padStart(4, "0")}`

        return HttpResponse.json({
            data: {
                items,
                pageNumber,
                pageSize,
                totalCount,
                totalPages,
                hasPreviousPage: pageNumber > 1,
                hasNextPage: pageNumber < totalPages,
                nextStudentCode,
            },
            success: true,
        })
    }),

    http.get("/students", async ({ request }) => {
        await delay(300)
        const url = new URL(request.url)
        const search = (url.searchParams.get("search") || "").toLowerCase().trim()
        const activeOnly = url.searchParams.get("activeOnly") === "true"
        const pageParam = url.searchParams.get("page") || url.searchParams.get("pageNumber")
        const pageSizeParam = url.searchParams.get("pageSize")
        const sortBy = url.searchParams.get("sortBy") || "code"
        const sortDirection = url.searchParams.get("sortDirection") || "asc"
        const yearParam = url.searchParams.get("academicYear")
        const academicYear = yearParam ? parseInt(yearParam, 10) : 2026

        let list = mockEstudiantes.map((e) => {
            const studentId = e.id || e.nanoId
            const yearEnrollment = studentYearEnrollments[studentId]?.[academicYear]
            return {
                id: studentId,
                firstName: (e as any).firstName || e.nombre || "",
                lastName: (e as any).lastName || e.apellido || "",
                fullName: (e as any).fullName || `${(e as any).firstName || e.nombre || ""} ${(e as any).lastName || e.apellido || ""}`.trim(),
                studentCode: (e as any).studentCode || e.codigo || null,
                documentType: e.documentType ?? "TarjetaIdentidad",
                documentNumber: e.documentNumber || null,
                birthDate: e.birthDate || null,
                gender: e.gender || null,
                email: e.email || null,
                address: e.address || null,
                city: e.city || null,
                guardianName: e.guardianName || null,
                guardianPhone: e.guardianPhone || null,
                guardianEmail: e.guardianEmail || null,
                guardianRelationship: e.guardianRelationship || null,
                emergencyContactName: e.emergencyContactName || null,
                emergencyContactPhone: e.emergencyContactPhone || null,
                medicalNotes: e.medicalNotes || null,
                bloodType: e.bloodType || null,
                generalObservations: e.generalObservations || null,
                isActive: e.isActive ?? (e.status !== "Inactive"),
                profilePictureUrl: e.profilePictureUrl || null,
                currentCourseId: yearEnrollment?.courseGroupId ?? null,
                currentCourseName: yearEnrollment?.courseName ?? null,
                currentGradeName: yearEnrollment?.gradeName ?? null,
                enrollmentNumber: yearEnrollment?.enrollmentNumber ?? null,
                enrollmentDate: yearEnrollment?.enrollmentDate ?? null,
            }
        })

        if (activeOnly) {
            list = list.filter((s) => s.isActive !== false)
        }
        if (search) {
            list = list.filter((s) =>
                s.fullName.toLowerCase().includes(search) ||
                (s.studentCode && s.studentCode.toLowerCase().includes(search)) ||
                (s.documentNumber && s.documentNumber.includes(search))
            )
        }

        list.sort((a, b) => {
            let comparison = 0
            if (sortBy === "code") {
                const codeA = a.studentCode || ""
                const codeB = b.studentCode || ""
                comparison = codeA.localeCompare(codeB, undefined, { numeric: true })
            } else {
                comparison = a.fullName.localeCompare(b.fullName)
            }
            return sortDirection === "desc" ? -comparison : comparison
        })

        const totalCount = list.length
        const isPaged = pageParam !== null || pageSizeParam !== null
        const pageNumber = Math.max(1, parseInt(pageParam || "1", 10) || 1)
        const pageSize = pageSizeParam
            ? Math.min(200, Math.max(1, parseInt(pageSizeParam, 10) || 20))
            : (isPaged ? 20 : Math.max(1, totalCount))
        const totalPages = pageSize > 0 ? Math.ceil(totalCount / pageSize) : 0
        const items = isPaged ? list.slice((pageNumber - 1) * pageSize, pageNumber * pageSize) : list
        const { nextNumber, nextStudentCode } = computeNextStudentCode(mockConfiguredPrefix)

        return HttpResponse.json({
            data: {
                items,
                pageNumber,
                pageSize,
                totalCount,
                totalPages,
                hasPreviousPage: pageNumber > 1,
                hasNextPage: pageNumber < totalPages,
                nextStudentCode,
            },
            success: true,
        })
    }),

    // --- Obtener/Mostrar Foto de Estudiante (GET) ---
    http.get("/api/v1/classes/:classId/students/:studentId/photo", async ({ params }) => {
        const { studentId } = params
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (!target || !target.profilePictureUrl) {
            return new HttpResponse(null, { status: 404, statusText: "Not Found" })
        }

        // Si es una URL directa / CDN externa, realiza un Redirect (302) según el backend
        return HttpResponse.redirect(target.profilePictureUrl, 302)
    }),

    http.get("/classes/:classId/students/:studentId/photo", async ({ params }) => {
        const { studentId } = params
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (!target || !target.profilePictureUrl) {
            return new HttpResponse(null, { status: 404, statusText: "Not Found" })
        }

        return HttpResponse.redirect(target.profilePictureUrl, 302)
    }),

    // --- Subida de Foto de Estudiante (POST) ---
    http.post("/api/v1/classes/:classId/students/:studentId/photo", async ({ params }) => {
        await delay(500)
        const { classId, studentId } = params
        const photoUrl = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces`

        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = photoUrl
        }

        return HttpResponse.json({
            success: true,
            data: {
                studentPublicId: studentId,
                classPublicId: classId,
                photoUrl,
            },
        })
    }),

    http.post("/classes/:classId/students/:studentId/photo", async ({ params }) => {
        await delay(500)
        const { classId, studentId } = params
        const photoUrl = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces`

        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = photoUrl
        }

        return HttpResponse.json({
            success: true,
            data: {
                studentPublicId: studentId,
                classPublicId: classId,
                photoUrl,
            },
        })
    }),

    // --- Eliminación de Foto de Estudiante (DELETE) ---
    http.delete("/api/v1/classes/:classId/students/:studentId/photo", async ({ params }) => {
        await delay(400)
        const { studentId } = params
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = null
        }

        return new HttpResponse(null, { status: 204 })
    }),

    http.delete("/classes/:classId/students/:studentId/photo", async ({ params }) => {
        await delay(400)
        const { studentId } = params
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = null
        }

        return new HttpResponse(null, { status: 204 })
    }),

    // --- Actualización Completa de Estudiante (PUT) ---
    http.put("/api/v1/students/:studentId", async ({ params, request }) => {
        await delay(400)
        const { studentId } = params
        const body: any = await request.json()

        const newCode = body.studentCode && String(body.studentCode).trim()
        if (!newCode) {
            return HttpResponse.json(
                {
                    status: 400,
                    title: "Bad Request",
                    detail: "El código de estudiante es obligatorio.",
                },
                { status: 400 }
            )
        }

        const conflict = mockEstudiantes.some(
            (s) => (s.id !== studentId && s.nanoId !== studentId && s.studentId !== studentId) &&
                   s.codigo?.trim().toUpperCase() === newCode.toUpperCase()
        )
        if (conflict) {
            return HttpResponse.json(
                {
                    status: 409,
                    title: "Conflict",
                    detail: `A student with code '${newCode}' already exists in this workspace.`,
                },
                { status: 409 }
            )
        }

        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            if (body.firstName) target.nombre = body.firstName
            if (body.lastName) target.apellido = body.lastName
            if (body.studentCode !== undefined) target.codigo = body.studentCode
            if (body.email !== undefined) target.email = body.email
            if (body.documentType !== undefined) target.documentType = body.documentType
            if (body.documentNumber !== undefined) target.documentNumber = body.documentNumber
            if (body.birthDate !== undefined) target.birthDate = body.birthDate
            if (body.gender !== undefined) target.gender = body.gender
            if (body.address !== undefined) target.address = body.address
            if (body.city !== undefined) target.city = body.city
            if (body.guardianName !== undefined) target.guardianName = body.guardianName
            if (body.guardianEmail !== undefined) target.guardianEmail = body.guardianEmail
            if (body.guardianPhone !== undefined) target.guardianPhone = body.guardianPhone
            if (body.guardianRelationship !== undefined) target.guardianRelationship = body.guardianRelationship
            if (body.emergencyContactName !== undefined) target.emergencyContactName = body.emergencyContactName
            if (body.emergencyContactPhone !== undefined) target.emergencyContactPhone = body.emergencyContactPhone
            if (body.bloodType !== undefined) target.bloodType = body.bloodType
            if (body.medicalNotes !== undefined) target.medicalNotes = body.medicalNotes
            if (body.generalObservations !== undefined) target.generalObservations = body.generalObservations
            if (body.isActive !== undefined && body.isActive !== null) {
                target.isActive = body.isActive
                target.status = body.isActive ? "Active" : "Inactive"
            }
        }

        const updatedStudent = {
            id: studentId,
            studentId,
            firstName: body.firstName || target?.nombre || "Estudiante",
            lastName: body.lastName || target?.apellido || "",
            fullName: `${body.firstName || target?.nombre || ""} ${body.lastName || target?.apellido || ""}`.trim(),
            studentCode: body.studentCode ?? target?.codigo ?? null,
            email: body.email ?? target?.email ?? null,
            documentType: body.documentType ?? target?.documentType ?? 0,
            documentNumber: body.documentNumber ?? target?.documentNumber ?? null,
            birthDate: body.birthDate ?? target?.birthDate ?? null,
            gender: body.gender ?? target?.gender ?? null,
            address: body.address ?? target?.address ?? null,
            city: body.city ?? target?.city ?? null,
            guardianName: body.guardianName ?? target?.guardianName ?? null,
            guardianEmail: body.guardianEmail ?? target?.guardianEmail ?? null,
            guardianPhone: body.guardianPhone ?? target?.guardianPhone ?? null,
            guardianRelationship: body.guardianRelationship ?? target?.guardianRelationship ?? null,
            emergencyContactName: body.emergencyContactName ?? target?.emergencyContactName ?? null,
            emergencyContactPhone: body.emergencyContactPhone ?? target?.emergencyContactPhone ?? null,
            bloodType: body.bloodType ?? target?.bloodType ?? null,
            medicalNotes: body.medicalNotes ?? target?.medicalNotes ?? null,
            generalObservations: body.generalObservations ?? target?.generalObservations ?? null,
            isActive: body.isActive ?? target?.isActive ?? true,
            status: (body.isActive ?? target?.isActive ?? true) ? "Active" : "Inactive",
            profilePictureUrl: target?.profilePictureUrl ?? null,
            lastModifiedAtUtc: new Date().toISOString(),
        }

        return HttpResponse.json({
            success: true,
            data: updatedStudent,
        })
    }),

    http.put("/students/:studentId", async ({ params, request }) => {
        await delay(400)
        const { studentId } = params
        const body: any = await request.json()

        const newCode = body.studentCode && String(body.studentCode).trim()
        if (!newCode) {
            return HttpResponse.json(
                {
                    status: 400,
                    title: "Bad Request",
                    detail: "El código de estudiante es obligatorio.",
                },
                { status: 400 }
            )
        }

        const conflict = mockEstudiantes.some(
            (s) => (s.id !== studentId && s.nanoId !== studentId && s.studentId !== studentId) &&
                   s.codigo?.trim().toUpperCase() === newCode.toUpperCase()
        )
        if (conflict) {
            return HttpResponse.json(
                {
                    status: 409,
                    title: "Conflict",
                    detail: `A student with code '${newCode}' already exists in this workspace.`,
                },
                { status: 409 }
            )
        }

        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            if (body.firstName) target.nombre = body.firstName
            if (body.lastName) target.apellido = body.lastName
            if (body.studentCode !== undefined) target.codigo = body.studentCode
            if (body.email !== undefined) target.email = body.email
            if (body.documentType !== undefined) target.documentType = body.documentType
            if (body.documentNumber !== undefined) target.documentNumber = body.documentNumber
            if (body.birthDate !== undefined) target.birthDate = body.birthDate
            if (body.gender !== undefined) target.gender = body.gender
            if (body.address !== undefined) target.address = body.address
            if (body.city !== undefined) target.city = body.city
            if (body.guardianName !== undefined) target.guardianName = body.guardianName
            if (body.guardianEmail !== undefined) target.guardianEmail = body.guardianEmail
            if (body.guardianPhone !== undefined) target.guardianPhone = body.guardianPhone
            if (body.guardianRelationship !== undefined) target.guardianRelationship = body.guardianRelationship
            if (body.emergencyContactName !== undefined) target.emergencyContactName = body.emergencyContactName
            if (body.emergencyContactPhone !== undefined) target.emergencyContactPhone = body.emergencyContactPhone
            if (body.bloodType !== undefined) target.bloodType = body.bloodType
            if (body.medicalNotes !== undefined) target.medicalNotes = body.medicalNotes
            if (body.generalObservations !== undefined) target.generalObservations = body.generalObservations
            if (body.isActive !== undefined && body.isActive !== null) {
                target.isActive = body.isActive
                target.status = body.isActive ? "Active" : "Inactive"
            }
        }

        const updatedStudent = {
            id: studentId,
            studentId,
            firstName: body.firstName || target?.nombre || "Estudiante",
            lastName: body.lastName || target?.apellido || "",
            fullName: `${body.firstName || target?.nombre || ""} ${body.lastName || target?.apellido || ""}`.trim(),
            studentCode: body.studentCode ?? target?.codigo ?? null,
            email: body.email ?? target?.email ?? null,
            documentType: body.documentType ?? target?.documentType ?? 0,
            documentNumber: body.documentNumber ?? target?.documentNumber ?? null,
            birthDate: body.birthDate ?? target?.birthDate ?? null,
            gender: body.gender ?? target?.gender ?? null,
            address: body.address ?? target?.address ?? null,
            city: body.city ?? target?.city ?? null,
            guardianName: body.guardianName ?? target?.guardianName ?? null,
            guardianEmail: body.guardianEmail ?? target?.guardianEmail ?? null,
            guardianPhone: body.guardianPhone ?? target?.guardianPhone ?? null,
            guardianRelationship: body.guardianRelationship ?? target?.guardianRelationship ?? null,
            emergencyContactName: body.emergencyContactName ?? target?.emergencyContactName ?? null,
            emergencyContactPhone: body.emergencyContactPhone ?? target?.emergencyContactPhone ?? null,
            bloodType: body.bloodType ?? target?.bloodType ?? null,
            medicalNotes: body.medicalNotes ?? target?.medicalNotes ?? null,
            generalObservations: body.generalObservations ?? target?.generalObservations ?? null,
            isActive: body.isActive ?? target?.isActive ?? true,
            status: (body.isActive ?? target?.isActive ?? true) ? "Active" : "Inactive",
            profilePictureUrl: target?.profilePictureUrl ?? null,
            lastModifiedAtUtc: new Date().toISOString(),
        }

        return HttpResponse.json({
            success: true,
            data: updatedStudent,
        })
    }),

    // --- Subida de Foto de Estudiante (Directa por Estudiante) ---
    http.post("/api/v1/students/:studentId/photo", async ({ params }) => {
        await delay(300)
        const { studentId } = params
        const photoUrl = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces`
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = photoUrl
        }
        return HttpResponse.json({
            success: true,
            data: {
                studentPublicId: studentId,
                photoUrl,
            },
        })
    }),

    http.post("/students/:studentId/photo", async ({ params }) => {
        await delay(300)
        const { studentId } = params
        const photoUrl = `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces`
        const target = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )
        if (target) {
            target.profilePictureUrl = photoUrl
        }
        return HttpResponse.json({
            success: true,
            data: {
                studentPublicId: studentId,
                photoUrl,
            },
        })
    }),

    // --- Matrícula Individual en Año Lectivo / Grupo Escolar ---
    http.post("/api/v1/students/:studentId/academic-enrollment", async ({ params, request }) => {
        await delay(300)
        const { studentId } = params as { studentId: string }
        const body: any = await request.json()
        const { courseGroupPublicId, enrollmentDate, enrollmentNumber, observations, academicYear: bodyYear } = body

        const student = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )

        // Resolver nombre de salón y grado desde mockCourseGroups
        const courseGroup = mockCourseGroups.find(
            (g) => g.id === courseGroupPublicId || g.publicId === courseGroupPublicId
        )
        const courseName = courseGroup?.name || "Grupo Asignado"
        const gradeName = courseGroup?.academicGradeName || "Grado"
        const resolvedYear = bodyYear || courseGroup?.academicYear || 2026

        // Persistir matrícula en el mapa por año para que las consultas GET reflejen el cambio
        if (student) {
            const sid = student.id || student.nanoId
            if (!studentYearEnrollments[sid]) studentYearEnrollments[sid] = {}
            studentYearEnrollments[sid][resolvedYear] = {
                courseGroupId: courseGroupPublicId,
                courseName,
                gradeName,
                enrollmentDate: enrollmentDate || new Date().toISOString().split("T")[0],
                enrollmentNumber: enrollmentNumber || null,
            }
            if (courseGroup) {
                courseGroup.enrolledStudentsCount = (courseGroup.enrolledStudentsCount || 0) + 1
            }
        }

        return HttpResponse.json({
            data: {
                enrollmentPublicId: `enr_${Math.random().toString(36).substring(2, 9)}`,
                studentPublicId: studentId,
                studentFullName: student ? `${student.nombre} ${student.apellido}` : "Estudiante",
                studentCode: student?.codigo || null,
                academicGradePublicId: courseGroup?.academicGradePublicId || "grd_10",
                academicGradeName: gradeName,
                courseGroupPublicId: courseGroupPublicId,
                courseGroupName: courseName,
                academicYear: resolvedYear,
                enrollmentDate: enrollmentDate || new Date().toISOString().split("T")[0],
                enrollmentNumber: enrollmentNumber || null,
                status: "Active",
                observations: observations || null,
                createdAtUtc: new Date().toISOString(),
                lastModifiedAtUtc: null,
            },
        })
    }),

    http.post("/students/:studentId/academic-enrollment", async ({ params, request }) => {
        await delay(300)
        const { studentId } = params as { studentId: string }
        const body: any = await request.json()
        const { courseGroupPublicId, enrollmentDate, enrollmentNumber, observations, academicYear: bodyYear } = body

        const student = mockEstudiantes.find(
            (e) => e.id === studentId || e.nanoId === studentId || e.studentId === studentId
        )

        const courseGroup = mockCourseGroups.find(
            (g) => g.id === courseGroupPublicId || g.publicId === courseGroupPublicId
        )
        const courseName = courseGroup?.name || "Grupo Asignado"
        const gradeName = courseGroup?.academicGradeName || "Grado"
        const resolvedYear = bodyYear || courseGroup?.academicYear || 2026

        if (student) {
            const sid = student.id || student.nanoId
            if (!studentYearEnrollments[sid]) studentYearEnrollments[sid] = {}
            studentYearEnrollments[sid][resolvedYear] = {
                courseGroupId: courseGroupPublicId,
                courseName,
                gradeName,
                enrollmentDate: enrollmentDate || new Date().toISOString().split("T")[0],
                enrollmentNumber: enrollmentNumber || null,
            }
            if (courseGroup) {
                courseGroup.enrolledStudentsCount = (courseGroup.enrolledStudentsCount || 0) + 1
            }
        }

        return HttpResponse.json({
            data: {
                enrollmentPublicId: `enr_${Math.random().toString(36).substring(2, 9)}`,
                studentPublicId: studentId,
                studentFullName: student ? `${student.nombre} ${student.apellido}` : "Estudiante",
                studentCode: student?.codigo || null,
                academicGradePublicId: courseGroup?.academicGradePublicId || "grd_10",
                academicGradeName: gradeName,
                courseGroupPublicId: courseGroupPublicId,
                courseGroupName: courseName,
                academicYear: resolvedYear,
                enrollmentDate: enrollmentDate || new Date().toISOString().split("T")[0],
                enrollmentNumber: enrollmentNumber || null,
                status: "Active",
                observations: observations || null,
                createdAtUtc: new Date().toISOString(),
                lastModifiedAtUtc: null,
            },
        })
    }),

    // --- Herramientas de Clase: Generador de Grupos Aleatorios ---
    http.post("/api/v1/classes/:classId/tools/random-groups", async ({ params, request }) => {
        await delay(500)
        const body: any = await request.json()
        const excluded = new Set(body.excludedStudentIds || [])

        const candidates = mockEstudiantes
            .filter((e) => !excluded.has(e.id) && !excluded.has(e.nanoId) && !excluded.has(e.studentId))
            .map((e) => ({
                studentId: e.id || e.nanoId || "std",
                firstName: e.nombre,
                lastName: e.apellido,
                fullName: `${e.nombre} ${e.apellido}`,
                studentCode: e.codigo || null,
                profilePictureUrl: e.profilePictureUrl || null,
                gender: (e as any).gender || null,
                performanceScore: e.promedio || 3.5,
            }))

        const shuffled = [...candidates].sort(() => 0.5 - Math.random())
        const numGroups = body.groupCount || Math.max(1, Math.ceil(shuffled.length / (body.groupSize || 4)))
        const groupsList: any[] = []

        for (let i = 0; i < numGroups; i++) {
            groupsList.push({
                groupNumber: i + 1,
                groupName: `Equipo ${i + 1}`,
                members: [],
                selectedLeader: null,
            })
        }

        shuffled.forEach((student, idx) => {
            const targetGroup = groupsList[idx % numGroups]
            if (targetGroup) {
                targetGroup.members.push(student)
            }
        })

        if (body.pickRandomLeaderPerGroup) {
            groupsList.forEach((group) => {
                if (group.members.length > 0) {
                    const leader = group.members[Math.floor(Math.random() * group.members.length)]
                    group.selectedLeader = {
                        studentId: leader.studentId,
                        fullName: leader.fullName,
                        profilePictureUrl: leader.profilePictureUrl,
                    }
                }
            })
        }

        return HttpResponse.json({
            totalStudents: candidates.length,
            groupCount: groupsList.length,
            groups: groupsList,
        })
    }),

    // --- Herramientas de Clase: Selección de Líder / Estudiante al Azar ---
    http.post("/api/v1/classes/:classId/tools/random-groups/pick-student", async ({ request }) => {
        await delay(300)
        const body: any = await request.json()
        const ids: string[] = body.studentPublicIds || []

        const candidates = mockEstudiantes
            .filter((e) => ids.includes(e.id) || ids.includes(e.nanoId) || (e.studentId && ids.includes(e.studentId)))
            .map((e) => ({
                studentId: e.id || e.nanoId || "std",
                firstName: e.nombre,
                lastName: e.apellido,
                fullName: `${e.nombre} ${e.apellido}`,
                studentCode: e.codigo || null,
                profilePictureUrl: e.profilePictureUrl || null,
            }))

        const pool = candidates.length > 0 ? candidates : [
            {
                studentId: ids[0] || "std_1",
                firstName: "Estudiante",
                lastName: "Seleccionado",
                fullName: "Estudiante Seleccionado",
                studentCode: null,
                profilePictureUrl: null,
            },
        ]

        const picked = pool[Math.floor(Math.random() * pool.length)]
        return HttpResponse.json(picked)
    }),

    // --- Herramientas de Clase: Ruleta de Participación ---
    http.post("/api/v1/classes/:classId/tools/roulette", async ({ request }) => {
        await delay(500)
        const body: any = await request.json()
        const excluded = new Set(body.excludedStudentIds || [])

        const candidates = mockEstudiantes
            .filter((e) => !excluded.has(e.id) && !excluded.has(e.nanoId) && !excluded.has(e.studentId))
            .map((e) => ({
                studentId: e.id || e.nanoId || "std",
                firstName: e.nombre,
                lastName: e.apellido,
                fullName: `${e.nombre} ${e.apellido}`,
                studentCode: e.codigo || null,
                profilePictureUrl: e.profilePictureUrl || null,
                gender: (e as any).gender || null,
            }))

        const pool = candidates.length > 0 ? candidates : mockEstudiantes.map((e) => ({
            studentId: e.id || e.nanoId || "std",
            firstName: e.nombre,
            lastName: e.apellido,
            fullName: `${e.nombre} ${e.apellido}`,
            studentCode: e.codigo || null,
            profilePictureUrl: e.profilePictureUrl || null,
            gender: null,
        }))

        const selected = pool[Math.floor(Math.random() * pool.length)]

        return HttpResponse.json({
            selectedStudent: selected,
            eligibleCount: pool.length,
            totalClassStudents: mockEstudiantes.length,
            allCandidates: pool,
        })
    }),
]