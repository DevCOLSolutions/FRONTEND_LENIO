import { timedBlocks, toDraft, WEEK_DAYS, type SchoolShiftDto } from "./school-shifts"
import type { WorkloadClass } from "./workload"

/** Una hora de una clase en la semana. */
export interface TimetableLesson {
    classId: string
    /** 1 es lunes y 7 es domingo. */
    day: number
    startTime: string
    endTime: string
}

/** La semana de un docente, con las jornadas donde dicta. */
export interface MyTimetable {
    lessons: (TimetableLesson & { subject: string; course: string; room: string | null })[]
    shifts: SchoolShiftDto[]
}

export interface UnplacedClass {
    classId: string
    missingHours: number
    reason: "NoShift" | "NoHours" | "CourseFull" | "TeacherFull" | "NoCommonTime"
    /** Las horas que suman el curso o el docente, y las que caben en su semana. */
    needed: number
    available: number
}

export interface TimetableProposal {
    lessons: TimetableLesson[]
    unplaced: UnplacedClass[]
}

export interface GridRow {
    startTime: string
    endTime: string
    label: string
    isBreak: boolean
}

export interface UnplacedMessage {
    title: string
    detail?: string
    /** La pestaña donde se resuelve. */
    fix?: "shifts" | "hours"
}

const hourCount = (n: number) => (n === 1 ? "1 hora" : `${n} horas`)

/**
 * Las filas y los días de la semana. Con varias jornadas juntamos sus horas, sin numerarlas.
 * Igual si alguna clase está a una hora distinta a la de la jornada: así nunca queda escondida.
 */
export function weekGrid(shifts: SchoolShiftDto[], lessons: TimetableLesson[] = []): { rows: GridRow[]; days: typeof WEEK_DAYS } {
    const days = WEEK_DAYS.filter((d) => shifts.some((s) => s.days.includes(d.number)) || lessons.some((l) => l.day === d.number))
    const known = new Set(shifts.flatMap((s) => s.blocks.filter((b) => !b.isBreak).map((b) => `${b.startTime}-${b.endTime}`)))
    const extra = lessons.filter((l) => !known.has(`${l.startTime}-${l.endTime}`))
    if (shifts.length === 1 && extra.length === 0) {
        return { days, rows: timedBlocks(toDraft(shifts[0]!)).map(({ startTime, endTime, label, isBreak }) => ({ startTime, endTime, label, isBreak })) }
    }
    const rows = new Map<string, GridRow>()
    for (const b of [...shifts.flatMap((s) => s.blocks).filter((b) => !b.isBreak), ...extra]) {
        const [startTime, endTime] = [b.startTime.slice(0, 5), b.endTime.slice(0, 5)]
        rows.set(`${startTime}-${endTime}`, { startTime, endTime, label: "", isBreak: false })
    }
    return { days, rows: [...rows.values()].sort((a, b) => a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime)) }
}

export const isAt = (lesson: TimetableLesson, day: number, row: GridRow) =>
    lesson.day === day && lesson.startTime.slice(0, 5) === row.startTime && lesson.endTime.slice(0, 5) === row.endTime

/** Las horas que ya no coinciden con la jornada, porque la cambiaron después de guardar el horario. */
export function outsideShift(lessons: TimetableLesson[], shifts: SchoolShiftDto[]): TimetableLesson[] {
    const { rows, days } = weekGrid(shifts)
    return lessons.filter((l) => !days.some((d) => rows.some((r) => !r.isBreak && isAt(l, d.number, r))))
}

/** Docentes con dos clases a la misma hora: pasa al cambiar quién dicta una clase después de guardar el horario. */
export function teachersWithClashes(lessons: TimetableLesson[], classes: ReadonlyMap<string, WorkloadClass>): string[] {
    const found = new Set<string>()
    const lastEnd = new Map<string, string>()
    for (const l of [...lessons].sort((a, b) => a.startTime.localeCompare(b.startTime))) {
        const teacherId = classes.get(l.classId)?.teacherId
        if (!teacherId) continue
        const key = `${teacherId}:${l.day}`
        const end = lastEnd.get(key)
        if (end && l.startTime < end) found.add(teacherId)
        if (!end || l.endTime > end) lastEnd.set(key, l.endTime)
    }
    return [...found]
}

/** Las clases de un curso que tienen menos horas en el horario que en el plan de estudios. */
export function missingHours(classes: WorkloadClass[], lessons: TimetableLesson[]): { class: WorkloadClass; hours: number }[] {
    return classes
        .map((c) => ({ class: c, hours: c.weeklyHours - lessons.filter((l) => l.classId === c.id).length }))
        .filter((m) => m.hours > 0)
}

/** Lo que sigue por fuera después de ajustar la propuesta a mano. */
export function stillUnplaced(unplaced: UnplacedClass[], classes: ReadonlyMap<string, WorkloadClass>, lessons: TimetableLesson[]): UnplacedClass[] {
    const missing = new Map(missingHours([...classes.values()], lessons).map((m) => [m.class.id, m.hours]))
    return unplaced.flatMap((u) => {
        if (u.reason === "NoHours") return [u]
        const hours = missing.get(u.classId)
        return hours ? [{ ...u, missingHours: hours }] : []
    })
}

/** Qué quedó por fuera y por qué, en una frase por curso o por docente. */
export function unplacedMessages(
    unplaced: UnplacedClass[],
    classes: ReadonlyMap<string, WorkloadClass>,
    teacherName: (id: string) => string
): UnplacedMessage[] {
    const items = unplaced.flatMap((u) => {
        const c = classes.get(u.classId)
        return c ? [{ ...u, class: c }] : []
    })
    const of = (reason: UnplacedClass["reason"]) => items.filter((i) => i.reason === reason)
    const groupBy = (list: typeof items, key: (i: (typeof items)[number]) => string) => {
        const groups = new Map<string, typeof items>()
        for (const i of list) groups.set(key(i), [...(groups.get(key(i)) ?? []), i])
        return [...groups]
    }
    const names = (list: typeof items, name: (c: WorkloadClass) => string) => list.map((i) => `${name(i.class)} (${hourCount(i.missingHours)})`).join(", ")
    const list = (values: string[]) => [...new Set(values)].join(", ")

    const messages: UnplacedMessage[] = []
    const noShift = of("NoShift")
    if (noShift.length > 0) messages.push({ title: `Falta definir la jornada de ${list(noShift.map((i) => i.class.course))}.`, fix: "shifts" })
    const noHours = of("NoHours")
    if (noHours.length > 0) {
        messages.push({
            title: noHours.length === 1 ? "Una clase no tiene horas semanales." : `${noHours.length} clases no tienen horas semanales.`,
            detail: list(noHours.map((i) => i.class.subject)),
            fix: "hours",
        })
    }
    for (const [course, group] of groupBy(of("CourseFull"), (i) => i.class.course)) {
        messages.push({
            title: `${course} suma ${hourCount(group[0]!.needed)} y en su jornada caben ${group[0]!.available}.`,
            detail: `Quedó por fuera: ${names(group, (c) => c.subject)}`,
            fix: "hours",
        })
    }
    for (const [teacherId, group] of groupBy(of("TeacherFull"), (i) => i.class.teacherId ?? "")) {
        messages.push({
            title: `${teacherId ? teacherName(teacherId) : "Un docente"} suma ${hourCount(group[0]!.needed)} y en su semana caben ${group[0]!.available}.`,
            detail: `Quedó por fuera: ${names(group, (c) => c.name)}`,
        })
    }
    for (const i of of("NoCommonTime")) {
        const teacher = i.class.teacherId ? ` y ${teacherName(i.class.teacherId)}` : ""
        messages.push({
            title: `${i.missingHours === 1 ? "Falta" : "Faltan"} ${hourCount(i.missingHours)} de ${i.class.name}.`,
            detail: teacher ? `No encontramos otro momento en que ${i.class.course}${teacher} estén libres a la vez.` : `No encontramos otro momento libre para ${i.class.course}.`,
        })
    }
    return messages
}
