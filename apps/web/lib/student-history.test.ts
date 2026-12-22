import { describe, expect, it } from "vitest"
import { studentHistory } from "./student-history"

describe("studentHistory", () => {
    it("ordena del más reciente al más antiguo y no repite el traslado", () => {
        const entries = studentHistory(
            [{ transferId: "t", transferredAtUtc: "2026-05-01T10:00:00Z" }] as never,
            [
                { movementId: "m1", type: "Withdrawn", occurredAtUtc: "2026-03-01T10:00:00Z" },
                { movementId: "m2", type: "Reactivated", occurredAtUtc: "2026-06-01T10:00:00Z" },
                { movementId: "m3", type: "Transferred", occurredAtUtc: "2026-05-01T10:00:00Z" },
            ]
        )
        expect(entries.map((e) => e.id)).toEqual(["m2", "t", "m1"])
    })
})
