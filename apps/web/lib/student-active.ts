import { getStudentStatusInfo } from "@/types/student"

/** Activo en la clase: ni marcado como inactivo ni retirado, trasladado o graduado. */
export function isStudentActive(student: { isActive?: boolean | null; status?: string | number | null }) {
    return student.isActive !== false && getStudentStatusInfo(student.status).label === getStudentStatusInfo(true).label
}

/** Trasladado a otra clase: aquí solo queda para consultar, no entra en lo que se haga de ahora en adelante. */
export function isTransferred(student: { status?: string | number | null }) {
    return getStudentStatusInfo(student.status).key === "Transferred"
}
