import { getStudentStatusInfo } from "@/types/student"

/** Activo en la clase: ni marcado como inactivo ni retirado, trasladado o graduado. */
export function isStudentActive(student: { isActive?: boolean | null; status?: string | number | null }) {
    return student.isActive !== false && getStudentStatusInfo(student.status).label === getStudentStatusInfo(true).label
}
