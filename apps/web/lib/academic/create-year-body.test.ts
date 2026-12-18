import { describe, expect, it } from "vitest"
import { buildCreateYearBody } from "./create-year-body"

describe("cuerpo para crear un año escolar", () => {
    it("recorta el nombre, activa el año y conserva las fechas", () => {
        expect(
            buildCreateYearBody({ name: " 2026-2027 ", yearNumber: 2026, status: "active", isCurrentActive: true, startDate: "2026-08-17", endDate: "2027-06-18" })
        ).toEqual({
            name: "2026-2027",
            startDate: "2026-08-17",
            endDate: "2027-06-18",
            code: null,
            description: "Año lectivo 2026-2027",
            setAsActive: true,
        })
    })

    it("sin cierre ni calendario manda nulos, y activa solo si se pidió", () => {
        const body = buildCreateYearBody({ name: "2026", yearNumber: 2026, calendarType: "A", startDate: "2026-01-26" })
        expect(body.endDate).toBeNull()
        expect(body.code).toBe("A")
        expect(body.setAsActive).toBe(false)
    })
})
