import { getStudentStatusInfo } from "@/types/student"

/** Trasladado a otra clase: aquí solo queda para consultar. */
export function isTransferred(student: { status?: string | number | null }) {
    return getStudentStatusInfo(student.status).key === "Transferred"
}

/** Retirado de la clase: conserva sus datos y puede volver. */
export function isWithdrawn(student: { status?: string | number | null }) {
    return getStudentStatusInfo(student.status).key === "Withdrawn"
}

/** Ya no está en la clase: no entra en asistencia, planilla, tareas, dinámicas ni conteos. */
export function hasLeft(student: { status?: string | number | null }) {
    return isTransferred(student) || isWithdrawn(student)
}
