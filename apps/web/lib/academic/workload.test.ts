import { describe, expect, it } from "vitest"
import type { Clase } from "@/types/classes"
import { bySubject, loadText, teacherChanges, workloadClasses } from "./workload"

const clase = (id: string, area: string, courseIdentifier: string, teacherId: string | null = null, estado: Clase["estado"] = "activa") =>
    ({ id, nombre: `${area} ${courseIdentifier}`, area, courseIdentifier, teacherId, estado }) as Clase

const classes = workloadClasses(
    [
        clase("a10", "Álgebra", "10A"),
        clase("a8", "Álgebra", "8A", "ana"),
        clase("b8", "Biología", "8A", "luis"),
        clase("b9", "Biología", "9A", "se-fue"),
        clase("old", "Biología", "6A", "ana", "archivada"),
    ],
    ["ana", "luis"]
)

describe("asignación académica", () => {
    it("agrupa por asignatura con los cursos en orden, sin las archivadas", () => {
        expect(bySubject(classes).map((g) => [g.subject, g.classes.map((c) => c.course)])).toEqual([
            ["Álgebra", ["8A", "10A"]],
            ["Biología", ["8A", "9A"]],
        ])
    })

    it("una clase cuyo docente ya no está en el colegio queda sin docente", () => {
        expect(classes.filter((c) => !c.teacherId).map((c) => c.id)).toEqual(["a10", "b9"])
    })

    it("una clase espera a quien aún no acepta la invitación, y suma sus horas", () => {
        const waiting = { ...clase("a6", "Álgebra", "6A"), teacherInvitationId: "inv_rosa", weeklyHours: 4 } as Clase
        const other = { ...clase("a7", "Álgebra", "7A"), teacherInvitationId: "inv_cancelada" } as Clase
        const load = workloadClasses([waiting, other], ["ana", "inv_rosa"])
        expect(load.map((c) => c.teacherId)).toEqual(["inv_rosa", null])
        expect(loadText(load)).toBe("2 clases · 4 horas a la semana")
        expect(loadText(load.slice(1))).toBe("1 clase")
        expect(loadText([])).toBe("Sin clases asignadas")
    })

    it("envía solo lo que cambió y no toca las clases de otra persona", () => {
        expect(teacherChanges(classes, "ana", new Set(["a10", "b9"]))).toEqual([
            { classId: "a8", teacherId: null },
            { classId: "a10", teacherId: "ana" },
            { classId: "b9", teacherId: "ana" },
        ])
        expect(teacherChanges(classes, "ana", new Set(["a8"]))).toEqual([])
    })
})
