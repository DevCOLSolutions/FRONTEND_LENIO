import { describe, expect, it } from "vitest"
import { missingHours, outsideShift, stillUnplaced, teachersWithClashes, unplacedMessages, weekGrid, type TimetableLesson, type UnplacedClass } from "./timetable"
import type { SchoolShiftDto } from "./school-shifts"
import type { WorkloadClass } from "./workload"

const block = (startTime: string, endTime: string, isBreak = false) => ({ startTime: `${startTime}:00`, endTime: `${endTime}:00`, isBreak })
const shift = (days: number[], ...blocks: ReturnType<typeof block>[]): SchoolShiftDto => ({ name: "Única", stages: ["Secondary"], days, blocks })
const lesson = (classId: string, day: number, start: string, end: string): TimetableLesson => ({ classId, day, startTime: `${start}:00`, endTime: `${end}:00` })
const clase = (id: string, course: string, teacherId: string | null, weeklyHours = 2): WorkloadClass => ({ id, name: `Álgebra ${course}`, subject: "Álgebra", course, teacherId, weeklyHours })

const morning = shift([1, 2], block("07:00", "08:00"), block("08:00", "08:30", true), block("08:30", "09:30"))
const classes = new Map([clase("a", "8A", "ana"), clase("b", "8B", "ana"), clase("c", "9A", null)].map((c) => [c.id, c]))

describe("weekGrid", () => {
    it("numera las horas y muestra los descansos de una jornada", () => {
        const { rows, days } = weekGrid([morning])
        expect(rows.map((r) => r.label)).toEqual(["1ª hora", "Descanso", "2ª hora"])
        expect(days.map((d) => d.name)).toEqual(["Lunes", "Martes"])
    })

    it("junta las horas de dos jornadas sin repetirlas", () => {
        const { rows, days } = weekGrid([morning, shift([1, 6], block("07:00", "08:00"), block("07:45", "08:30"))])
        expect(rows.map((r) => r.startTime)).toEqual(["07:00", "07:45", "08:30"])
        expect(days.map((d) => d.number)).toEqual([1, 2, 6])
    })
})

describe("weekGrid con clases fuera de la jornada", () => {
    it("agrega su hora y su día para que no queden escondidas", () => {
        const { rows, days } = weekGrid([morning], [lesson("a", 1, "07:00", "08:00"), lesson("b", 6, "10:00", "11:00")])
        expect(rows.map((r) => r.startTime)).toEqual(["07:00", "08:30", "10:00"])
        expect(days.map((d) => d.number)).toEqual([1, 2, 6])
        expect(weekGrid([], []).rows).toEqual([])
    })
})

describe("stillUnplaced", () => {
    it("deja solo lo que la persona no ha ubicado", () => {
        const base = { needed: 32, available: 30 }
        const unplaced: UnplacedClass[] = [
            { classId: "a", missingHours: 2, reason: "TeacherFull", ...base },
            { classId: "b", missingHours: 2, reason: "TeacherFull", ...base },
        ]
        const lessons = [lesson("a", 1, "07:00", "08:00"), lesson("a", 2, "07:00", "08:00"), lesson("b", 1, "08:30", "09:30")]
        expect(stillUnplaced(unplaced, classes, lessons)).toEqual([{ ...unplaced[1], missingHours: 1 }])
    })
})

describe("horario guardado", () => {
    it("reconoce las horas que la jornada ya no tiene", () => {
        const lessons = [lesson("a", 1, "07:00", "08:00"), lesson("a", 3, "07:00", "08:00"), lesson("a", 1, "08:00", "08:30")]
        expect(outsideShift(lessons, [morning])).toEqual(lessons.slice(1))
    })

    it("encuentra los docentes con dos clases a la vez, aunque empiecen a distinta hora", () => {
        expect(teachersWithClashes([lesson("a", 1, "07:00", "08:00"), lesson("b", 1, "07:45", "08:30")], classes)).toEqual(["ana"])
        expect(teachersWithClashes([lesson("a", 1, "07:00", "08:00"), lesson("b", 1, "08:00", "09:00"), lesson("c", 1, "07:00", "08:00")], classes)).toEqual([])
    })

    it("cuenta las horas que faltan", () => {
        expect(missingHours([classes.get("a")!, clase("d", "8A", null, 0)], [lesson("a", 1, "07:00", "08:00")])).toEqual([{ class: classes.get("a"), hours: 1 }])
    })
})

describe("unplacedMessages", () => {
    const out = (classId: string, reason: UnplacedClass["reason"], missing = 1, needed = 0, available = 0): UnplacedClass => ({ classId, reason, missingHours: missing, needed, available })
    const messages = (...items: UnplacedClass[]) => unplacedMessages(items, classes, () => "Ana López")

    it("da una frase por docente con todas sus clases", () => {
        expect(messages(out("a", "TeacherFull", 1, 32, 30), out("b", "TeacherFull", 1, 32, 30))).toEqual([
            { title: "Ana López suma 32 horas y en su semana caben 30.", detail: "Quedó por fuera: Álgebra 8A (1 hora), Álgebra 8B (1 hora)" },
        ])
    })

    it("dice dónde se arregla lo que falta por configurar", () => {
        expect(messages(out("a", "NoHours", 0), out("b", "NoShift", 2)).map((m) => [m.title, m.fix])).toEqual([
            ["Falta definir la jornada de 8B.", "shifts"],
            ["Una clase no tiene horas semanales.", "hours"],
        ])
    })

    it("no nombra a un docente si la clase no tiene", () => {
        expect(messages(out("c", "NoCommonTime", 2))[0]).toEqual({ title: "Faltan 2 horas de Álgebra 9A.", detail: "No encontramos otro momento libre para 9A." })
    })
})
