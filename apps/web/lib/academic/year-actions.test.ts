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
        expect(ids(year({}, ["open"]))).toEqual(["edit", "activate", "archive", "delete"])
    })

    it("no se puede iniciar sin periodos y dice por qué", () => {
        expect(find(year(), "activate")).toMatchObject({ enabled: false, reason: expect.stringContaining("periodos") })
    })

    it("el año activo se puede cerrar, regresar a planeación o eliminar si está vacío; nunca archivar", () => {
        const active = year({ status: "active", isCurrentActive: true }, ["closed", "open"])
        expect(ids(active)).toEqual(["edit", "close", "revertToPlanning", "delete"])
        expect(find(active, "close")?.enabled).toBe(false)
        expect(find(active, "delete")?.enabled).toBe(true)
    })

    it("un año activo sin clases se elimina aunque no tenga periodos que cerrar", () => {
        const active = year({ status: "active", isCurrentActive: true })
        expect(find(active, "delete")?.enabled).toBe(true)
        expect(find(year({ status: "active", isCurrentActive: true, classesCount: 2 }), "delete")?.enabled).toBe(false)
    })

    it("se cierra cuando todos sus periodos están cerrados", () => {
        const active = year({ status: "active", isCurrentActive: true }, ["closed", "closed"])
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
