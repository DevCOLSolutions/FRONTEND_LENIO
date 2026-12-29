import type { Clase } from "@/types/classes"

export interface WorkloadClass {
    id: string
    name: string
    subject: string
    /** El curso, o el nombre de la clase si la crearon sin curso. */
    course: string
    teacherId: string | null
}

const compare = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true })

/** Las clases activas. Si el docente ya no pertenece al colegio, la clase cuenta como «sin docente». */
export function workloadClasses(classes: Clase[], memberIds: string[]): WorkloadClass[] {
    return classes
        .filter((c) => c.estado === "activa")
        .map((c) => ({
            id: c.id || c.nanoId,
            name: c.nombre,
            subject: c.area || c.nombre,
            course: c.courseIdentifier || c.nombre,
            teacherId: c.teacherId && memberIds.includes(c.teacherId) ? c.teacherId : null,
        }))
        .sort((a, b) => compare(a.subject, b.subject) || compare(a.course, b.course))
}

/** Una fila por asignatura, con sus cursos: así se asigna «Álgebra en 8A, 8B y 9A» de una vez. */
export function bySubject(classes: WorkloadClass[]): { subject: string; classes: WorkloadClass[] }[] {
    const groups = new Map<string, WorkloadClass[]>()
    for (const c of classes) groups.set(c.subject, [...(groups.get(c.subject) ?? []), c])
    return [...groups].map(([subject, items]) => ({ subject, classes: items }))
}

/** Solo lo que cambió: las que recibe el docente y las que quedan sin docente. */
export function teacherChanges(classes: WorkloadClass[], teacherId: string, chosen: ReadonlySet<string>): { classId: string; teacherId: string | null }[] {
    return classes
        .filter((c) => chosen.has(c.id) !== (c.teacherId === teacherId))
        .map((c) => ({ classId: c.id, teacherId: chosen.has(c.id) ? teacherId : null }))
}
