import type { AcademicStructure, AcademicStructurePayload } from "@/types/academic-structure"
import { applyTemplate, confirmedCourses, coursesProblem, withMissingGrades, type DraftCourses } from "./courses"
import { chosenGrades, confirmedAreas, draftAreas, draftGrades, gradesProblem, planProblem, type DraftArea, type DraftGrade } from "./plan"
import { DEFAULT_SCALE, confirmedScale, scaleProblem, type DraftScale } from "./scale"
import { defaultStartYear, fromOpenYear, newYear, parseDecimal, yearProblem, type DraftYear } from "./year"

export const STEPS = [
    { title: "Año lectivo", description: "Cuándo empieza, cuándo termina y en cuántos periodos se divide." },
    { title: "Niveles y grados", description: "Marca solo los que ofrece tu colegio. Pueden ser todos o uno solo." },
    { title: "Plan de estudios", description: "Abre un nivel y toca un grado para quitar o poner la asignatura en él." },
    { title: "Cursos", description: "Cuántos cursos hay por grado. Usa la plantilla y desmarca los que no tengas." },
    { title: "Escala de valoración", description: "Elige cómo se llaman tus niveles y define el rango de notas." },
    { title: "Revisa y crea", description: "Todavía no hemos guardado nada. Al confirmar, creamos todo." },
] as const

export interface StructureDraft {
    step: number
    /** El paso más lejano al que llegó: hasta ahí puede saltar. */
    furthest: number
    year: DraftYear
    grades: DraftGrade[]
    areas: DraftArea[]
    courses: DraftCourses
    scale: DraftScale
}

const DEFAULT_PERIODS = 4

export function newDraft(structure: AcademicStructure, today: Date): StructureDraft {
    const grades = draftGrades(structure)
    const open = structure.years[0]
    return {
        step: 0,
        furthest: 0,
        year: open ? fromOpenYear(open, DEFAULT_PERIODS) : newYear(defaultStartYear(today), "A", DEFAULT_PERIODS),
        grades,
        areas: draftAreas(structure, grades),
        courses: applyTemplate([], 2, "6A"),
        scale: DEFAULT_SCALE,
    }
}

/** Pasa a otro paso. Los cursos se completan con los grados que se hayan elegido. */
export function goToStep(draft: StructureDraft, step: number): StructureDraft {
    return {
        ...draft,
        step,
        furthest: Math.max(draft.furthest, step),
        courses: step >= 3 ? withMissingGrades(draft.courses, chosenGrades(draft.grades)) : draft.courses,
    }
}

export function stepProblem(draft: StructureDraft, step: number): string | null {
    const grades = chosenGrades(draft.grades)
    if (step === 0) return yearProblem(draft.year)
    if (step === 1) return gradesProblem(draft.grades)
    if (step === 2) return planProblem(draft.areas, draft.grades)
    if (step === 3) return coursesProblem(draft.courses, grades)
    if (step === 4) return scaleProblem(draft.scale)
    return null
}

/** El primer paso con algo por corregir; útil si se cambió un paso anterior. */
export const firstBrokenStep = (draft: StructureDraft): number => STEPS.findIndex((_, i) => stepProblem(draft, i) !== null)

/** Una clase por cada asignatura de cada curso. */
export function classesCount(draft: StructureDraft): number {
    const subjects = confirmedAreas(draft.areas, draft.grades).flatMap((a) => a.subjects)
    return confirmedCourses(draft.courses, chosenGrades(draft.grades)).reduce(
        (sum, course) => sum + subjects.filter((s) => s.gradeKeys.includes(course.gradeKey)).length,
        0
    )
}

export function toPayload(draft: StructureDraft): AcademicStructurePayload {
    const { year } = draft
    const grades = chosenGrades(draft.grades)
    return {
        year: year.existingId
            ? { academicYearPublicId: year.existingId, name: null, startDate: null, endDate: null, calendar: null }
            : { academicYearPublicId: null, name: year.name, startDate: year.startDate, endDate: year.endDate, calendar: year.calendar },
        periods: year.periods.map((p) => ({
            name: p.name.trim(),
            startDate: p.startDate,
            endDate: p.endDate,
            weightPercentage: parseDecimal(p.weight),
        })),
        grades: grades.map((g) => ({ key: g.key, name: g.name.trim(), shortCode: g.shortCode, stage: g.stage })),
        areas: confirmedAreas(draft.areas, draft.grades),
        courses: confirmedCourses(draft.courses, grades),
        scale: confirmedScale(draft.scale),
    }
}

// ——— Seguir después: el borrador queda en este navegador hasta confirmar. ———

const VERSION = 2
const storageKey = (workspaceId: string) => `lenio-academic-structure:${workspaceId}`

/** Un borrador que empezó con un servidor anterior no trae los grados sugeridos: es mejor empezar de nuevo que mostrarlo incompleto. */
const isComplete = (draft: StructureDraft) =>
    draft.grades.every((g) => typeof g.number === "number") &&
    draft.areas.every((a) => a.subjects.every((s) => Array.isArray(s.suggested) && Array.isArray(s.offeredIn)))

export function loadDraft(workspaceId: string, structure: AcademicStructure): StructureDraft | null {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey(workspaceId)) ?? "null") as { version: number; draft: StructureDraft } | null
        if (saved?.version !== VERSION || !isComplete(saved.draft)) return null
        // El año elegido pudo cerrarse o borrarse mientras tanto.
        const { existingId } = saved.draft.year
        return existingId && !structure.years.some((y) => y.id === existingId) ? null : saved.draft
    } catch {
        return null
    }
}

export function saveDraft(workspaceId: string, draft: StructureDraft): void {
    try {
        localStorage.setItem(storageKey(workspaceId), JSON.stringify({ version: VERSION, draft }))
    } catch {
        // Sin espacio o sin permiso en el navegador: el asistente sigue, solo que no se podrá retomar.
    }
}

export function clearDraft(workspaceId: string): void {
    try {
        localStorage.removeItem(storageKey(workspaceId))
    } catch {
        // Nada que limpiar.
    }
}
