export type ReadinessTopic =
    | "Periods"
    | "GradingScale"
    | "Courses"
    | "Classes"
    | "ClassTeachers"
    | "TeacherInvitations"
    | "CourseDirectors"
    | "Timetable"
    | "Students"

export interface YearReadiness {
    canStart: boolean
    otherActiveYear: string | null
    /** `pending` en cero: ya está listo. */
    items: { topic: ReadinessTopic; pending: number; total: number }[]
}

export interface ReadinessTask {
    topic: ReadinessTopic
    title: string
    isDone: boolean
    /** Sin esto el año no se puede iniciar. */
    isRequired: boolean
    /** La sección de Académico donde se resuelve. Los periodos se definen en la misma pantalla del año. */
    section?: string
}

interface TopicCopy {
    pending: (n: number, total: number) => string
    done: (total: number) => string
    isRequired?: boolean
    section?: string
    /** El enlace del menú que lleva el punto de pendiente. */
    menuItem?: string
}

const count = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`)
const falta = (n: number) => (n === 1 ? "Falta" : "Faltan")

const TOPICS: Record<ReadinessTopic, TopicCopy> = {
    Periods: { pending: () => "Define los periodos del año", done: (t) => count(t, "periodo definido", "periodos definidos"), isRequired: true },
    GradingScale: { pending: () => "Define la escala de valoración", done: () => "Escala de valoración definida", section: "grading-scale", menuItem: "grading_scale" },
    Courses: { pending: () => "Crea los cursos", done: (t) => count(t, "curso creado", "cursos creados"), isRequired: true, section: "courses", menuItem: "courses_groups" },
    Classes: {
        pending: (n, t) => (t === 0 ? "Agrega asignaturas a los grados para crear las clases" : `${falta(n)} ${count(n, "clase", "clases")} por crear`),
        done: (t) => count(t, "clase creada", "clases creadas"),
        section: "workload",
        menuItem: "workload",
    },
    ClassTeachers: { pending: (n, t) => `${n} de ${count(t, "clase", "clases")} sin docente`, done: () => "Todas las clases tienen docente", section: "workload", menuItem: "workload" },
    TeacherInvitations: {
        pending: (n) => `${count(n, "docente no ha aceptado", "docentes no han aceptado")} la invitación`,
        done: () => "Todos los docentes aceptaron la invitación",
        section: "members",
        menuItem: "members",
    },
    CourseDirectors: { pending: (n, t) => `${n} de ${count(t, "curso", "cursos")} sin director`, done: () => "Todos los cursos tienen director", section: "workload?tab=directors", menuItem: "workload" },
    Timetable: { pending: (n, t) => `${n} de ${count(t, "clase", "clases")} sin el horario completo`, done: () => "Horario completo", section: "schedule", menuItem: "schedule" },
    Students: { pending: (n, t) => `${n} de ${count(t, "curso", "cursos")} sin estudiantes`, done: () => "Todos los cursos tienen estudiantes", section: "enrollments", menuItem: "enrollments" },
}

/** Lo que el colegio debe tener para iniciar el año, con lo pendiente primero. */
export function readinessTasks({ items }: YearReadiness): ReadinessTask[] {
    return items
        // Sin clases no hay docentes ni horario por completar: ya lo dice la tarea de crearlas.
        .filter((i) => i.pending > 0 || i.total > 0)
        .map((i) => {
            const copy = TOPICS[i.topic]
            return {
                topic: i.topic,
                title: i.pending > 0 ? copy.pending(i.pending, i.total) : copy.done(i.total),
                isDone: i.pending === 0,
                // Con alguna clase creada el año ya se puede iniciar.
                isRequired: Boolean(copy.isRequired) || (i.topic === "Classes" && i.pending >= i.total),
                section: copy.section,
            }
        })
        .sort((a, b) => Number(a.isDone) - Number(b.isDone))
}

/** Los enlaces del menú de Académico que tienen algo pendiente. */
export function pendingMenuItems(readiness: YearReadiness | undefined): Record<string, boolean> {
    const pending = (readiness?.items ?? []).filter((i) => i.pending > 0).flatMap((i) => TOPICS[i.topic].menuItem ?? [])
    return Object.fromEntries(pending.map((id) => [id, true]))
}

/** «Faltan 3 cosas por completar.», para los avisos cortos. */
export function pendingText(tasks: ReadinessTask[]): string {
    const n = tasks.filter((t) => !t.isDone).length
    if (n === 0) return "Todo está listo para iniciarlo."
    return n === 1 ? "Falta 1 cosa por completar." : `Faltan ${n} cosas por completar.`
}
