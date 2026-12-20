/**
 * Pasos para dejar una clase lista. Todo se calcula con datos que ya existen: no se guarda nada.
 * Planilla, horario y descriptores cambian de un periodo a otro: basta con que UN periodo los tenga
 * para dar el paso por listo, así el resumen se ve desde el primer periodo y no hasta fin de año.
 */
/** Clave de la consulta del progreso: cualquier cambio exitoso la invalida (ver QueryProvider). */
export const CLASS_SETUP_PROGRESS_KEY = "class-setup-progress"

export type SetupStepId = "periods" | "scale" | "students" | "planilla" | "schedule" | "descriptors" | "resources" | "tasks"

export interface SetupInput {
    periodsCount: number
    periodsWithDatesCount: number
    levelsCount: number
    minGrade?: number
    maxGrade?: number
    passingGrade?: number
    decimalPlaces?: number
    studentsCount: number
    /** Periodos que ya tienen estructura de evaluación (planilla). Null mientras se consulta. */
    periodsWithPlanilla: number | null
    /** Periodos (por id) que tienen franjas de horario / descriptores. Null mientras se consulta. */
    periodsWithSchedule: number | null
    periodsWithDescriptors: number | null
    resourcesCount: number | null
    tasksCount: number
}

export interface SetupStep {
    id: SetupStepId
    title: string
    done: boolean
    /** Texto cuando está listo y cuando falta */
    text: string
    cta: string
    /** Los tres básicos para que la clase funcione */
    essential: boolean
    /** Ruta relativa a la clase y, si hace falta, la sección de Configuración */
    path: string
    section?: "periods" | "grading" | "attendance"
    /** true mientras se consulta el dato */
    loading: boolean
}

/** Nota con los decimales que eligió el usuario al crear la clase y coma decimal. */
export const formatGrade = (n?: number, decimals = 1) => (n === undefined ? "" : n.toFixed(Math.max(0, Math.min(4, decimals))).replace(".", ","))
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export function buildSetupSteps(i: SetupInput): SetupStep[] {
    const total = i.periodsCount
    const withDates = i.periodsWithDatesCount
    const periodsDone = total > 0 && withDates === total
    const scaleDone = i.levelsCount > 0 && i.maxGrade !== undefined && i.maxGrade > (i.minGrade ?? 0)
    const planillaDone = total > 0 && (i.periodsWithPlanilla ?? 0) > 0
    const scheduleDone = total > 0 && (i.periodsWithSchedule ?? 0) > 0
    const descriptorsDone = total > 0 && (i.periodsWithDescriptors ?? 0) > 0

    return [
        {
            id: "periods",
            title: "Periodos",
            done: periodsDone,
            essential: true,
            cta: "Configurar",
            path: "/settings",
            section: "periods",
            loading: false,
            text: periodsDone
                ? `${plural(total, "periodo con fechas", "periodos con fechas")}`
                : total > 0
                  ? "Faltan fechas en algunos periodos"
                  : "Define los periodos del año",
        },
        {
            id: "scale",
            title: "Escala de valoración",
            done: scaleDone,
            essential: true,
            cta: "Configurar",
            path: "/settings",
            section: "grading",
            loading: false,
            text: scaleDone
                ? `${formatGrade(i.minGrade, i.decimalPlaces)} a ${formatGrade(i.maxGrade, i.decimalPlaces)} · aprueba con ${formatGrade(i.passingGrade, i.decimalPlaces)}`
                : "Elige cómo se califica la clase",
        },
        {
            id: "students",
            title: "Estudiantes",
            done: i.studentsCount > 0,
            essential: true,
            cta: "Agregar",
            path: "/students",
            loading: false,
            text: i.studentsCount > 0 ? plural(i.studentsCount, "matriculado", "matriculados") : "Aún no hay estudiantes",
        },
        {
            id: "planilla",
            title: "Planilla de valoración",
            done: planillaDone,
            essential: false,
            cta: "Armar",
            path: "/evaluations",
            loading: i.periodsWithPlanilla === null,
            text: planillaDone ? "Planilla armada" : "Arma qué se evalúa y cuánto pesa",
        },
        {
            id: "schedule",
            title: "Horario",
            done: scheduleDone,
            essential: false,
            cta: "Agregar",
            path: "/settings",
            section: "attendance",
            loading: i.periodsWithSchedule === null,
            text: scheduleDone ? "Horario definido" : "Agrega los días y horas de clase",
        },
        {
            id: "descriptors",
            title: "Descriptores por periodo",
            done: descriptorsDone,
            essential: false,
            cta: "Escribir",
            path: "/settings",
            section: "grading",
            loading: i.periodsWithDescriptors === null,
            text: descriptorsDone ? "Descriptores escritos" : "Aún no escribes descriptores",
        },
        {
            id: "resources",
            title: "Recursos",
            done: (i.resourcesCount ?? 0) > 0,
            essential: false,
            cta: "Subir",
            path: "/repository",
            loading: i.resourcesCount === null,
            text: (i.resourcesCount ?? 0) > 0 ? plural(i.resourcesCount ?? 0, "archivo", "archivos") : "Sube materiales de la clase",
        },
        {
            id: "tasks",
            title: "Primera tarea",
            done: i.tasksCount > 0,
            essential: false,
            cta: "Crear",
            path: "/homeworks",
            loading: false,
            text: i.tasksCount > 0 ? plural(i.tasksCount, "tarea creada", "tareas creadas") : "Publica la primera tarea",
        },
    ]
}

/** Primer paso pendiente, empezando por los esenciales. */
export function nextSetupStep(steps: SetupStep[]): SetupStep | undefined {
    const pending = steps.filter((s) => !s.done && !s.loading)
    return pending.find((s) => s.essential) ?? pending[0]
}

export function setupMessage(done: number, total: number): string {
    if (done === total) return "Todo listo. Estás aprovechando Lenio al máximo."
    if (done === 0) return "Empecemos: configura tu clase paso a paso."
    if (total - done === 1) return "Un último paso y tu clase queda completa."
    if (done >= total / 2) return "Vas más de la mitad. Sigue así."
    return "Buen comienzo. Cada paso desbloquea más de Lenio."
}
