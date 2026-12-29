import type { Clase } from "@/types/classes"

export interface WorkloadClass {
    id: string
    name: string
    subject: string
    /** El curso, o el nombre de la clase si la crearon sin curso. */
    course: string
    /** El docente o su invitación pendiente. */
    teacherId: string | null
    weeklyHours: number
}

const compare = (a: string, b: string) => a.localeCompare(b, "es", { numeric: true })

/** Las clases activas. Si el docente ya no pertenece al colegio, la clase cuenta como «sin docente». */
export function workloadClasses(classes: Clase[], teacherIds: string[]): WorkloadClass[] {
    const known = (id: string | null | undefined) => (id && teacherIds.includes(id) ? id : null)
    return classes
        .filter((c) => c.estado === "activa")
        .map((c) => ({
            id: c.id || c.nanoId,
            name: c.nombre,
            subject: c.area || c.nombre,
            course: c.courseIdentifier || c.nombre,
            teacherId: known(c.teacherId) ?? known(c.teacherInvitationId),
            weeklyHours: c.weeklyHours ?? 0,
        }))
        .sort((a, b) => compare(a.subject, b.subject) || compare(a.course, b.course))
}

/** Una fila por asignatura, con sus cursos: así se asigna «Álgebra en 8A, 8B y 9A» de una vez. */
export function bySubject(classes: WorkloadClass[]): { subject: string; classes: WorkloadClass[] }[] {
    const groups = new Map<string, WorkloadClass[]>()
    for (const c of classes) groups.set(c.subject, [...(groups.get(c.subject) ?? []), c])
    return [...groups].map(([subject, items]) => ({ subject, classes: items }))
}

/** «3 clases · 12 horas a la semana». Sin horas en el plan de estudios, solo las clases. */
export function loadText(classes: WorkloadClass[]): string {
    if (classes.length === 0) return "Sin clases asignadas"
    const hours = classes.reduce((sum, c) => sum + c.weeklyHours, 0)
    const count = classes.length === 1 ? "1 clase" : `${classes.length} clases`
    return hours > 0 ? `${count} · ${hours === 1 ? "1 hora" : `${hours} horas`} a la semana` : count
}

/** Solo lo que cambió: las que recibe el docente y las que quedan sin docente. */
export function teacherChanges(classes: WorkloadClass[], teacherId: string, chosen: ReadonlySet<string>): { classId: string; teacherId: string | null }[] {
    return classes
        .filter((c) => chosen.has(c.id) !== (c.teacherId === teacherId))
        .map((c) => ({ classId: c.id, teacherId: chosen.has(c.id) ? teacherId : null }))
}
