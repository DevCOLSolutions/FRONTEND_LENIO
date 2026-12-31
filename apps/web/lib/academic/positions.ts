/** Los cargos de un colegio. Qué permite cada uno lo decide el servidor (`WorkspacePermissions`). */
export type SchoolPosition = "Rector" | "Coordinator" | "Secretary" | "Counselor"

export type SchoolPermission = "ManagePeople" | "ManageAcademics" | "ManageEnrollment" | "ViewStudents" | "ViewStudentGrades" | "ViewClasses" | "CorrectGrades"

export const SCHOOL_POSITIONS: { id: SchoolPosition; label: string; description: string }[] = [
    { id: "Rector", label: "Rectoría", description: "Organiza todo el colegio y da los cargos." },
    { id: "Coordinator", label: "Coordinación", description: "Organiza el año, los cursos, el horario y las matrículas. Consulta todas las clases, reabre periodos y corrige notas con motivo." },
    { id: "Secretary", label: "Secretaría", description: "Matricula, traslada y retira estudiantes. No ve notas." },
    { id: "Counselor", label: "Orientación", description: "Consulta a todos los estudiantes, sus notas y su asistencia, sin cambiar nada." },
]

/** «Coordinación y Orientación», siempre en el mismo orden. */
export function positionsText(positions: SchoolPosition[] | undefined): string {
    const labels = SCHOOL_POSITIONS.filter((p) => positions?.includes(p.id)).map((p) => p.label)
    return new Intl.ListFormat("es", { type: "conjunction" }).format(labels)
}
