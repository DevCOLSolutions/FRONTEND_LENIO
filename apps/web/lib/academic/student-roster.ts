import type { StudentRosterResult, StudentRosterReview } from "@/types/student-roster"

export const countStudents = (count: number) => (count === 1 ? "1 estudiante" : `${count} estudiantes`)

/** Cuántos entrarían a un curso al confirmar. */
export const incomingCount = (review: StudentRosterReview) => review.courses.reduce((sum, c) => sum + c.new + c.known, 0)

export const canImport = (review: StudentRosterReview) => review.totalProblems === 0 && incomingCount(review) > 0

export function resultText({ created, enrolled }: StudentRosterResult): string {
    if (enrolled === 0) return `Creamos y matriculamos ${countStudents(created)}.`
    if (created === 0) return `Matriculamos ${countStudents(enrolled)} que ya tenías.`
    return `Creamos ${countStudents(created)} y matriculamos ${enrolled} que ya tenías.`
}
