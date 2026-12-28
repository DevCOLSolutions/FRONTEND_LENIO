import type { DraftGrade } from "./plan"

export type CourseStyle = "6A" | "6-A" | "601"

export const COURSE_STYLES: { value: CourseStyle; label: string }[] = [
    { value: "6A", label: "6A, 6B" },
    { value: "6-A", label: "6-A, 6-B" },
    { value: "601", label: "601, 602" },
]

export const MAX_COURSES_PER_GRADE = 10

export interface DraftCourse {
    name: string
    included: boolean
}

export interface DraftCourses {
    style: CourseStyle
    perGrade: number
    byGrade: Record<string, DraftCourse[]>
}

/** «6°» da 6A o 601; un grado sin número, como Jardín, lleva el nombre completo: «Jardín A». */
export function courseName(grade: Pick<DraftGrade, "name" | "shortCode">, index: number, style: CourseStyle): string {
    const number = /^\d+/.exec(grade.shortCode ?? "")?.[0] ?? /^\d+/.exec(grade.name)?.[0]
    const letter = String.fromCharCode(65 + index)
    if (style === "601") return number ? `${number}${String(index + 1).padStart(2, "0")}` : `${grade.name.trim()} ${index + 1}`
    if (!number) return `${grade.name.trim()} ${letter}`
    return style === "6-A" ? `${number}-${letter}` : `${number}${letter}`
}

export const suggestedCourses = (grade: DraftGrade, perGrade: number, style: CourseStyle): DraftCourse[] =>
    Array.from({ length: perGrade }, (_, i) => ({ name: courseName(grade, i, style), included: true }))

/** Arma de nuevo los cursos de todos los grados. */
export const applyTemplate = (grades: DraftGrade[], perGrade: number, style: CourseStyle): DraftCourses => ({
    style,
    perGrade,
    byGrade: Object.fromEntries(grades.map((g) => [g.key, suggestedCourses(g, perGrade, style)])),
})

/** Un grado que se eligió después recibe sus cursos; los demás quedan como los dejó la persona. */
export function withMissingGrades(courses: DraftCourses, grades: DraftGrade[]): DraftCourses {
    const missing = grades.filter((g) => !courses.byGrade[g.key])
    return missing.length === 0
        ? courses
        : { ...courses, byGrade: { ...courses.byGrade, ...applyTemplate(missing, courses.perGrade, courses.style).byGrade } }
}

/** El primer nombre libre para un curso más en el grado. */
export function nextCourseName(grade: DraftGrade, current: DraftCourse[], style: CourseStyle): string {
    for (let i = 0; i < 26; i++) {
        const name = courseName(grade, i, style)
        if (!current.some((c) => c.name.toLowerCase() === name.toLowerCase())) return name
    }
    return ""
}

export const confirmedCourses = (courses: DraftCourses, grades: DraftGrade[]) =>
    grades.flatMap((g) => (courses.byGrade[g.key] ?? []).filter((c) => c.included).map((c) => ({ gradeKey: g.key, name: c.name })))

export function coursesProblem(courses: DraftCourses, grades: DraftGrade[]): string | null {
    const confirmed = confirmedCourses(courses, grades)
    if (confirmed.length === 0) return "Elige al menos un curso."
    const empty = grades.find((g) => !confirmed.some((c) => c.gradeKey === g.key))
    if (empty) return `${empty.name} quedó sin cursos. Agrega uno o quita el grado en el paso 2.`
    const seen = new Set<string>()
    const repeated = confirmed.find((c) => {
        const key = c.name.trim().toLowerCase()
        if (seen.has(key)) return true
        seen.add(key)
        return false
    })
    return repeated ? `Tienes dos cursos con el nombre «${repeated.name}».` : null
}
