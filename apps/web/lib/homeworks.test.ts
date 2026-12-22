import { describe, expect, it } from "vitest"
import { copyProblems, toCopyPayload } from "./homeworks"

describe("copyProblems", () => {
    it("nombra solo las copias que se quedaron sin el cambio", () => {
        const base = { classId: "c", assignmentId: "a" }
        expect(
            copyProblems([
                { ...base, className: "6B", updated: true, reason: null },
                { ...base, className: "6C", updated: false, reason: "closed" },
                { ...base, className: "6D", updated: false, reason: "noMatchingAttachment" },
            ])
        ).toBe("6C (está cerrada)")
    })
})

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
