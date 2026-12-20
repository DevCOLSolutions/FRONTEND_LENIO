import { describe, expect, it } from "vitest"
import type { AcademicYear } from "@/types/academic-year"
import { canManageAcademicYears, yearActions } from "./year-actions"

const year = (over: Partial<AcademicYear> = {}, periodStatuses: string[] = []): AcademicYear =>
    ({
        id: "y1",
        name: "2027",
        status: "planning",
        isCurrentActive: false,
        classesCount: 0,
        temporality: { periods: periodStatuses.map((status) => ({ status })) },
        ...over,
    }) as unknown as AcademicYear

const ids = (y: AcademicYear) => yearActions(y).map((a) => a.id)
const find = (y: AcademicYear, id: string) => yearActions(y).find((a) => a.id === id)

describe("canManageAcademicYears", () => {
    it("solo Owner y Admin, sin importar mayúsculas", () => {
        expect(canManageAcademicYears("Owner")).toBe(true)
        expect(canManageAcademicYears("admin")).toBe(true)
        expect(canManageAcademicYears("Member")).toBe(false)
        expect(canManageAcademicYears(undefined)).toBe(false)
    })
})

describe("yearActions", () => {
    it("un año en planeación se edita, inicia, archiva y elimina", () => {
        expect(ids(year({ classesCount: 1 }, ["open"]))).toEqual(["edit", "activate", "archive", "delete"])
    })

    it("no se puede iniciar sin clases y dice por qué", () => {
        expect(find(year(), "activate")).toMatchObject({ enabled: false, reason: "Agrega clases para iniciar el año escolar." })
        expect(find(year({ classesCount: 2 }), "activate")?.enabled).toBe(true)
    })

    it("no se puede iniciar mientras haya otro año activo, y dice cuál es", () => {
        expect(yearActions(year({ classesCount: 1 }, ["open"]), "2027").find((a) => a.id === "activate")).toMatchObject({
            enabled: false,
            reason: expect.stringContaining("2027"),
        })
        expect(yearActions(year({ classesCount: 1 }, ["open"]), null).find((a) => a.id === "activate")?.enabled).toBe(true)
    })

    it("el año activo con clases se puede cerrar y regresar a planeación; nunca archivar ni eliminar", () => {
        const active = year({ status: "active", isCurrentActive: true, classesCount: 2 }, ["closed", "open"])
        expect(ids(active)).toEqual(["edit", "close", "revertToPlanning", "delete"])
        expect(find(active, "close")?.enabled).toBe(false)
        expect(find(active, "delete")?.enabled).toBe(false)
    })

    it("un año activo sin clases no ofrece cerrar: no hubo nada que cerrar", () => {
        const active = year({ status: "active", isCurrentActive: true }, ["closed", "open"])
        expect(ids(active)).toEqual(["edit", "revertToPlanning", "delete"])
    })

    it("un año activo sin clases se elimina aunque no tenga periodos que cerrar", () => {
        const active = year({ status: "active", isCurrentActive: true })
        expect(find(active, "delete")?.enabled).toBe(true)
        expect(find(year({ status: "active", isCurrentActive: true, classesCount: 2 }), "delete")?.enabled).toBe(false)
    })

    it("se cierra cuando todos sus periodos están cerrados", () => {
        const active = year({ status: "active", isCurrentActive: true, classesCount: 1 }, ["closed", "closed"])
        expect(find(active, "close")?.enabled).toBe(true)
    })

    it("un año con clases no se elimina", () => {
        expect(find(year({ classesCount: 3 }, ["open"]), "delete")).toMatchObject({ enabled: false, reason: expect.stringContaining("clases") })
    })

    it("un año cerrado se archiva; uno archivado se desarchiva; ambos se eliminan si no tienen clases", () => {
        expect(ids(year({ status: "closed" }))).toEqual(["archive", "delete"])
        expect(ids(year({ status: "archived" }))).toEqual(["unarchive", "delete"])
        expect(find(year({ status: "archived" }), "delete")?.enabled).toBe(true)
        expect(find(year({ status: "closed", classesCount: 3 }), "delete")?.enabled).toBe(false)
    })
})
