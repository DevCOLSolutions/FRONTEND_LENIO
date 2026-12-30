import { describe, expect, it } from "vitest"
import type { TimetableLesson } from "./timetable"
import { applyMove, moveOption, removeLesson, type MoveContext, type PickedLesson, type TimetablePlace } from "./timetable-moves"
import type { WorkloadClass } from "./workload"

const clock = (hour: number) => String(hour).padStart(2, "0")
const at = (day: number, hour: number): TimetablePlace => ({ day, startTime: `${clock(hour)}:00:00`, endTime: `${clock(hour + 1)}:00:00` })
const lesson = (classId: string, day: number, hour: number): TimetableLesson => ({ classId, ...at(day, hour) })
const clase = (id: string, subject: string, course: string, teacherId: string | null): [string, WorkloadClass] => [
    id,
    { id, name: `${subject} ${course}`, subject, course, teacherId, weeklyHours: 2 },
]

const context: MoveContext = {
    classes: new Map([
        clase("mat8", "Matemáticas", "8A", "ana"),
        clase("bio8", "Biología", "8A", "luis"),
        clase("mat9", "Matemáticas", "9A", "ana"),
        clase("art9", "Arte", "9A", null),
        clase("art7", "Arte", "7A", null),
    ]),
    rooms: new Map([
        ["8A", "101"],
        ["7A", " 101 "],
    ]),
}
// Lunes: 8A ve Matemáticas y Biología; 9A ve Matemáticas a la tercera hora.
const lessons = [lesson("mat8", 1, 7), lesson("bio8", 1, 8), lesson("mat9", 1, 9), lesson("art7", 2, 7)]
const picked = (l: TimetableLesson): PickedLesson => ({ classId: l.classId, from: l })

describe("moveOption", () => {
    it("deja mover a una hora libre y cambiar dos clases del mismo curso", () => {
        expect(moveOption(lessons, picked(lessons[0]!), at(3, 7), context)).toEqual({ kind: "move" })
        expect(moveOption(lessons, picked(lessons[0]!), at(1, 8), context)).toEqual({ kind: "swap" })
        expect(moveOption(lessons, picked(lessons[0]!), at(1, 7), context)).toBeNull()
    })

    it("dice qué docente o qué salón está ocupado", () => {
        expect(moveOption(lessons, picked(lessons[0]!), at(1, 9), context)).toEqual({ kind: "blocked", reason: "Docente en 9A" })
        expect(moveOption(lessons, picked(lessons[1]!), at(2, 7), context)).toEqual({ kind: "blocked", reason: "Salón en uso por 7A" })
    })

    it("no cambia dos clases si el docente de la otra queda con un cruce", () => {
        const all = [...lessons, lesson("bio8", 1, 9)].filter((l) => l !== lessons[1]).concat(lesson("art9", 1, 7))
        const biology = all.find((l) => l.classId === "bio8")!
        // Matemáticas de 8A tendría que ir a la hora en que Ana dicta en 9A.
        expect(moveOption(all, picked(biology), at(1, 7), context)).toEqual({ kind: "blocked", reason: "Matemáticas: Docente en 9A" })
    })

    it("reconoce cruces entre jornadas con horas distintas", () => {
        const half: TimetablePlace = { day: 1, startTime: "09:30:00", endTime: "10:30:00" }
        expect(moveOption(lessons, picked(lessons[0]!), half, context)?.kind).toBe("blocked")
    })

    it("una hora que falta solo va a un momento libre", () => {
        const missing: PickedLesson = { classId: "bio8", from: null }
        expect(moveOption(lessons, missing, at(1, 7), context)).toBeNull()
        expect(moveOption(lessons, missing, at(3, 7), context)).toEqual({ kind: "move" })
    })
})

describe("cambios en el horario", () => {
    it("mueve, cambia, ubica y quita sin tocar lo demás", () => {
        const moved = applyMove(lessons, picked(lessons[0]!), at(3, 7), context.classes)
        expect(moved).toHaveLength(4)
        expect(moved).toContainEqual(lesson("mat8", 3, 7))

        const swapped = applyMove(lessons, picked(lessons[0]!), at(1, 8), context.classes)
        expect(swapped).toHaveLength(4)
        expect(swapped).toEqual(expect.arrayContaining([lesson("mat8", 1, 8), lesson("bio8", 1, 7), lesson("mat9", 1, 9)]))

        expect(applyMove(lessons, { classId: "bio8", from: null }, at(3, 7), context.classes)).toHaveLength(5)
        expect(removeLesson(lessons, picked(lessons[0]!))).toEqual(lessons.slice(1))
    })
})
