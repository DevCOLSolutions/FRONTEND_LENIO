import { describe, expect, it } from "vitest"
import { toCopyPayload } from "./homeworks"

describe("toCopyPayload", () => {
    it("no lleva la planilla ni nada de estudiantes concretos", () => {
        const copy = toCopyPayload({
            title: "Taller",
            status: "published",
            submissionType: "file",
            allowLateSubmissions: false,
            assignedTo: "allClass",
            academicPeriodPublicId: "p1",
            gradebookParentNodeId: "n1",
            extensions: [
                { appliesTo: "allClass", newDueAtUtc: "2026-05-01T00:00:00Z" },
                { appliesTo: "specificStudents", newDueAtUtc: "2026-05-02T00:00:00Z", studentIds: ["s1"] },
            ],
        })
        expect(copy).not.toHaveProperty("academicPeriodPublicId")
        expect(copy).not.toHaveProperty("gradebookParentNodeId")
        expect(copy.extensions).toEqual([{ appliesTo: "allClass", newDueAtUtc: "2026-05-01T00:00:00Z" }])
        expect(copy.title).toBe("Taller")
    })
})
