import type { AcademicStructure, SchoolStage } from "@/types/academic-structure"

export const STAGES: { value: SchoolStage; label: string }[] = [
    { value: "EarlyChildhood", label: "Preescolar" },
    { value: "Primary", label: "Primaria" },
    { value: "Secondary", label: "Secundaria" },
    { value: "HighSchool", label: "Media" },
]

export interface DraftGrade {
    key: string
    name: string
    shortCode: string | null
    stage: SchoolStage
    included: boolean
    /** Lo agregó la persona, así que puede quitarlo. */
    isCustom: boolean
}

export interface DraftSubject {
    id: string
    name: string
    code: string | null
    suggested: SchoolStage[]
    /** Incluye grados sin elegir: si luego se eligen, la asignatura ya viene marcada en ellos. */
    gradeKeys: string[]
}

export interface DraftArea {
    id: string
    name: string
    code: string | null
    isBasic: boolean
    stages: SchoolStage[]
    included: boolean
    subjects: DraftSubject[]
}

export const nameKey = (name: string) =>
    name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/^\d+\s*[°º]\s+/, "").replace(/[-\s]/g, "")

export function draftGrades(structure: AcademicStructure): DraftGrade[] {
    return structure.grades.map((g, i) => ({
        key: `g${i}`,
        name: g.name,
        shortCode: g.shortCode,
        stage: g.stage,
        included: g.isExisting,
        isCustom: false,
    }))
}

export function draftAreas(structure: AcademicStructure, grades: DraftGrade[]): DraftArea[] {
    return structure.areas.map((area, a) => ({
        id: `a${a}`,
        name: area.name,
        code: area.code,
        isBasic: area.isBasic,
        stages: area.stages,
        included: area.isBasic,
        subjects: area.subjects.map((s, i) => ({
            id: `a${a}-${i}`,
            name: s.name,
            code: s.code,
            suggested: s.suggested,
            gradeKeys: grades.filter((g) => s.suggested.includes(g.stage)).map((g) => g.key),
        })),
    }))
}

/** Un grado propio recibe las asignaturas que sugerimos para su nivel. */
export function addGrade(grades: DraftGrade[], areas: DraftArea[], stage: SchoolStage, name: string): { grades: DraftGrade[]; areas: DraftArea[] } {
    const key = `c${crypto.randomUUID()}`
    return {
        grades: [...grades, { key, name, shortCode: null, stage, included: true, isCustom: true }],
        areas: areas.map((area) => ({
            ...area,
            subjects: area.subjects.map((s) => (s.suggested.includes(stage) ? { ...s, gradeKeys: [...s.gradeKeys, key] } : s)),
        })),
    }
}

/** De Preescolar a Media, sin importar en qué orden se agregaron. */
export const chosenGrades = (grades: DraftGrade[]) =>
    STAGES.flatMap(({ value }) => grades.filter((g) => g.included && g.stage === value && g.name.trim()))

/** Los grados donde aplica el área. Una dimensión de preescolar no aparece en primaria. */
export const areaGrades = (area: DraftArea, grades: DraftGrade[]) => chosenGrades(grades).filter((g) => area.stages.includes(g.stage))

/** Solo lo que se va a crear: áreas elegidas, con asignaturas y en grados que el colegio ofrece. */
export function confirmedAreas(areas: DraftArea[], grades: DraftGrade[]) {
    return areas
        .filter((a) => a.included && a.name.trim())
        .map((a) => {
            const keys = areaGrades(a, grades).map((g) => g.key)
            return {
                name: a.name.trim(),
                code: a.code,
                isBasic: a.isBasic,
                subjects: a.subjects
                    .map((s) => ({ name: s.name.trim(), code: s.code, gradeKeys: keys.filter((k) => s.gradeKeys.includes(k)) }))
                    .filter((s) => s.name && s.gradeKeys.length > 0),
            }
        })
        .filter((a) => a.subjects.length > 0)
}

/** Áreas que la ley pide y quedaron sin asignatura en algún grado. Es un aviso: el colegio decide. */
export function missingBasicAreas(areas: DraftArea[], grades: DraftGrade[]): { area: string; grades: string[] }[] {
    return areas
        .filter((a) => a.isBasic)
        .map((a) => ({
            area: a.name,
            grades: areaGrades(a, grades)
                .filter((g) => !a.subjects.some((s) => s.name.trim() && s.gradeKeys.includes(g.key)))
                .map((g) => g.name),
        }))
        .filter((m) => m.grades.length > 0)
}

const firstRepeated = (names: string[]) => names.find((name, i) => names.findIndex((n) => nameKey(n) === nameKey(name)) < i)

export function gradesProblem(grades: DraftGrade[]): string | null {
    const chosen = chosenGrades(grades)
    if (chosen.length === 0) return "Elige al menos un grado."
    const repeated = firstRepeated(chosen.map((g) => g.name))
    return repeated ? `Tienes dos grados con el nombre «${repeated}».` : null
}

export function planProblem(areas: DraftArea[], grades: DraftGrade[]): string | null {
    const confirmed = confirmedAreas(areas, grades)
    if (confirmed.length === 0) return "Elige al menos una asignatura."
    const area = firstRepeated(confirmed.map((a) => a.name))
    if (area) return `Tienes dos áreas con el nombre «${area}».`
    for (const a of confirmed) {
        const subject = firstRepeated(a.subjects.map((s) => s.name))
        if (subject) return `En «${a.name}» hay dos asignaturas con el nombre «${subject}».`
    }
    return null
}
