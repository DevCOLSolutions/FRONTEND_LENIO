import type { GridRow, TimetableLesson } from "./timetable"
import type { WorkloadClass } from "./workload"

/** Un momento de la semana, como lo guarda el servidor. */
export type TimetablePlace = Omit<TimetableLesson, "classId">

/** La hora que la persona eligió mover. Sin `from`, es una hora que falta por ubicar. */
export interface PickedLesson {
    classId: string
    from: TimetablePlace | null
}

/** Qué pasa si la hora elegida va a un momento: se mueve, se cambia con otra o no se puede. */
export type MoveOption = { kind: "move" | "swap" } | { kind: "blocked"; reason: string }

export interface MoveContext {
    classes: ReadonlyMap<string, WorkloadClass>
    /** El salón de cada curso, si lo tiene. */
    rooms: ReadonlyMap<string, string>
}

export const placeOf = (day: number, row: GridRow): TimetablePlace => ({ day, startTime: `${row.startTime}:00`, endTime: `${row.endTime}:00` })

const isSame = (a: TimetablePlace, b: TimetablePlace) => a.day === b.day && a.startTime === b.startTime && a.endTime === b.endTime
const overlaps = (a: TimetablePlace, b: TimetablePlace) => a.day === b.day && a.startTime < b.endTime && b.startTime < a.endTime

export const isPicked = (picked: PickedLesson | null, lesson: TimetableLesson) =>
    Boolean(picked?.from && picked.classId === lesson.classId && isSame(picked.from, lesson))

/** Quién está ocupado en ese momento, o nada si la clase cabe. */
function busyReason(classId: string, place: TimetablePlace, others: TimetableLesson[], { classes, rooms }: MoveContext): string | null {
    const moving = classes.get(classId)
    if (!moving) return "No encontramos la clase"
    const roomOf = (course: string) => rooms.get(course)?.trim().toLowerCase()
    for (const other of others.filter((l) => overlaps(l, place))) {
        const c = classes.get(other.classId)
        if (!c) continue
        if (moving.teacherId && c.teacherId === moving.teacherId) return `Docente en ${c.course}`
        if (c.course === moving.course) return `${c.course} tiene ${c.subject}`
        if (roomOf(moving.course) && roomOf(moving.course) === roomOf(c.course)) return `Salón en uso por ${c.course}`
    }
    return null
}

/** Las horas que ocupan un momento, entre las del curso de la clase elegida. */
const lessonAt = (lessons: TimetableLesson[], picked: PickedLesson, to: TimetablePlace, classes: MoveContext["classes"]) =>
    lessons.find((l) => isSame(l, to) && classes.get(l.classId)?.course === classes.get(picked.classId)?.course)

/** Si la hora elegida puede ir a ese momento. Nada si allí no cambiaría algo. */
export function moveOption(lessons: TimetableLesson[], picked: PickedLesson, to: TimetablePlace, context: MoveContext): MoveOption | null {
    const target = lessonAt(lessons, picked, to, context.classes)
    if (target?.classId === picked.classId || (target && !picked.from)) return null
    const others = lessons.filter((l) => l !== target && !isPicked(picked, l))
    const reason = busyReason(picked.classId, to, others, context)
    if (reason) return { kind: "blocked", reason }
    // La otra clase pasa al lugar que deja la elegida: también debe caber allí.
    const otherReason = target && picked.from && busyReason(target.classId, picked.from, others, context)
    if (otherReason) return { kind: "blocked", reason: `${context.classes.get(target.classId)!.subject}: ${otherReason}` }
    return { kind: target ? "swap" : "move" }
}

/** El horario con la hora elegida en su nuevo momento. Si ese momento estaba ocupado, las dos cambian de lugar. */
export function applyMove(lessons: TimetableLesson[], picked: PickedLesson, to: TimetablePlace, classes: MoveContext["classes"]): TimetableLesson[] {
    const target = lessonAt(lessons, picked, to, classes)
    const moved = lessons
        .filter((l) => !isPicked(picked, l))
        .map((l) => (l === target && picked.from ? { ...picked.from, classId: l.classId } : l))
    return [...moved, { ...to, classId: picked.classId }]
}

export const removeLesson = (lessons: TimetableLesson[], picked: PickedLesson) => lessons.filter((l) => !isPicked(picked, l))
