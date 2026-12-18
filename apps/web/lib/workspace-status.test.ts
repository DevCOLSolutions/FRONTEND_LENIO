import { describe, expect, it } from "vitest"
import { inactiveStatusOf } from "./workspace-status"

describe("inactiveStatusOf", () => {
    it("reconoce espacios suspendidos y archivados sin importar mayúsculas", () => {
        expect(inactiveStatusOf({ status: "Suspended" })).toBe("Suspended")
        expect(inactiveStatusOf({ status: "archived" })).toBe("Archived")
    })

    it("no marca como inactivo un espacio activo ni uno sin estado", () => {
        expect(inactiveStatusOf({ status: "Active" })).toBeNull()
        expect(inactiveStatusOf({})).toBeNull()
        expect(inactiveStatusOf(null)).toBeNull()
        expect(inactiveStatusOf(undefined)).toBeNull()
    })
})
