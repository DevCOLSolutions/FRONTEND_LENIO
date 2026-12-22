import { describe, expect, it } from "vitest"
import { hasLeft, isTransferred, isWithdrawn } from "./student-active"

describe("estado en la clase", () => {
    it("retirados y trasladados ya no están en la clase", () => {
        expect(hasLeft({ status: "Withdrawn" })).toBe(true)
        expect(hasLeft({ status: "Transferred" })).toBe(true)
        expect(hasLeft({ status: "Active" })).toBe(false)
    })
    it("los distingue entre sí", () => {
        expect(isWithdrawn({ status: "Withdrawn" })).toBe(true)
        expect(isTransferred({ status: "Withdrawn" })).toBe(false)
    })
})
