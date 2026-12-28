import type { AcademicStructure, SchoolStage } from "@/types/academic-structure"

/** Los niveles y ciclos de la educación formal en Colombia (Ley 115 de 1994). */
export const STAGES: { value: SchoolStage; label: string }[] = [
    { value: "EarlyChildhood", label: "Educación preescolar" },
    { value: "Primary", label: "Educación básica primaria" },
    { value: "Secondary", label: "Educación básica secundaria" },
    { value: "HighSchool", label: "Educación media" },
]

export interface DraftGrade {
    key: string
    name: string
    shortCode: string | null
    stage: SchoolStage
    /** El grado en el plan sugerido: 6 para Sexto, 0 para preescolar. */
    number: number
    included: boolean
    /** Lo agregó la persona, así que puede quitarlo. */
    isCustom: boolean
}

export interface DraftSubject {
    id: string
    name: string
    code: string | null
    suggested: number[]
    offeredIn: SchoolStage[]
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

/** «6°» si el grado tiene número; si no, su nombre: «Jardín». */
export const gradeLabel = (g: Pick<DraftGrade, "name" | "shortCode">) => (g.shortCode && /\d/.test(g.shortCode) ? g.shortCode : g.name)

export function draftGrades(structure: AcademicStructure): DraftGrade[] {
    return structure.grades.map((g, i) => ({
        key: `g${i}`,
        name: g.name,
        shortCode: g.shortCode,
        stage: g.stage,
        number: g.number,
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
            offeredIn: s.offeredIn,
            gradeKeys: grades.filter((g) => s.suggested.includes(g.number)).map((g) => g.key),
        })),
    }))
}

/** Un grado propio recibe las asignaturas del último grado de su nivel. */
export function addGrade(grades: DraftGrade[], areas: DraftArea[], stage: SchoolStage, name: string): { grades: DraftGrade[]; areas: DraftArea[] } {
    const key = `c${crypto.randomUUID()}`
    const number = Math.max(0, ...grades.filter((g) => g.stage === stage).map((g) => g.number))
    return {
        grades: [...grades, { key, name, shortCode: null, stage, number, included: true, isCustom: true }],
        areas: areas.map((area) =>
            area.stages.includes(stage)
                ? { ...area, subjects: area.subjects.map((s) => (s.suggested.includes(number) ? { ...s, gradeKeys: [...s.gradeKeys, key] } : s)) }
                : area
        ),
    }
}

/** De Preescolar a Media, sin importar en qué orden se agregaron. */
export const chosenGrades = (grades: DraftGrade[]) =>
    STAGES.flatMap(({ value }) => grades.filter((g) => g.included && g.stage === value && g.name.trim()))

/** Solo los niveles que el colegio ofrece, con sus grados. */
export const chosenLevels = (grades: DraftGrade[]) =>
    STAGES.map((stage) => ({ ...stage, grades: chosenGrades(grades).filter((g) => g.stage === stage.value) })).filter((l) => l.grades.length > 0)

/** Los grados donde aplica el área. Una dimensión de preescolar no aparece en primaria. */
export const areaGrades = (area: DraftArea, grades: DraftGrade[]) => chosenGrades(grades).filter((g) => area.stages.includes(g.stage))

/** Agrega una asignatura en esos grados. Si el área ya la tiene, solo suma los grados. */
export function addSubject(area: DraftArea, name: string, gradeKeys: string[]): DraftArea {
    const existing = area.subjects.find((s) => nameKey(s.name) === nameKey(name))
    return {
        ...area,
        subjects: existing
            ? area.subjects.map((s) => (s === existing ? { ...s, gradeKeys: [...new Set([...s.gradeKeys, ...gradeKeys])] } : s))
            : [...area.subjects, { id: crypto.randomUUID(), name, code: null, suggested: [], offeredIn: area.stages, gradeKeys }],
    }
}

/** Agrega un área propia en ese nivel. Si ya existe en otro, es la misma área. */
export function addArea(areas: DraftArea[], name: string, stage: SchoolStage): DraftArea[] {
    const existing = areas.find((a) => nameKey(a.name) === nameKey(name))
    if (existing) return areas.map((a) => (a === existing ? { ...a, included: true, stages: [...new Set([...a.stages, stage])] } : a))
    return [...areas, { id: crypto.randomUUID(), name, code: null, isBasic: false, stages: [stage], included: true, subjects: [] }]
}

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

/** «9 áreas · 11 asignaturas», para leer un nivel sin abrirlo. */
export function levelSummary(areas: DraftArea[], levelGrades: DraftGrade[]): string {
    const confirmed = confirmedAreas(areas, levelGrades)
    const subjects = confirmed.reduce((sum, a) => sum + a.subjects.length, 0)
    return `${confirmed.length} ${confirmed.length === 1 ? "área" : "áreas"} · ${subjects} ${subjects === 1 ? "asignatura" : "asignaturas"}`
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
    return confirmedAreas(areas, grades).length === 0 ? "Elige al menos una asignatura." : null
}
