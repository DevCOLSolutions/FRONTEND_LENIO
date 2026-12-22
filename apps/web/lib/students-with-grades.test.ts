import { describe, expect, it } from "vitest"
import { studentIdsWithGrades } from "./students-with-grades"

describe("studentIdsWithGrades", () => {
    it("junta los periodos y solo cuenta notas mayores que cero", () => {
        const ids = studentIdsWithGrades([[{ studentPublicId: "a", finalGrade: 0 }], { data: [{ studentPublicId: "b", finalGrade: 3.5 }] }, undefined])
        expect([...ids]).toEqual(["b"])
    })
})
