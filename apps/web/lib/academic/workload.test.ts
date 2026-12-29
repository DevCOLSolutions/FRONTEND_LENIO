import { describe, expect, it } from "vitest"
import type { Clase } from "@/types/classes"
import { bySubject, teacherChanges, workloadClasses } from "./workload"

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

    it("envía solo lo que cambió y no toca las clases de otra persona", () => {
        expect(teacherChanges(classes, "ana", new Set(["a10", "b9"]))).toEqual([
            { classId: "a8", teacherId: null },
            { classId: "a10", teacherId: "ana" },
            { classId: "b9", teacherId: "ana" },
        ])
        expect(teacherChanges(classes, "ana", new Set(["a8"]))).toEqual([])
    })
})
