import { describe, expect, it } from "vitest"
import { toCourseCapacity } from "./course-capacity"

describe("cupo de un curso", () => {
    it("un curso sin cupo se guarda sin límite, nunca con 0 ni con un número inventado", () => {
        expect([null, undefined, "", " ", 0, "0", "-3", "abc"].map(toCourseCapacity)).toEqual(Array(8).fill(null))
    })

    it("conserva el cupo que escribió la persona", () => {
        expect(["35", 40].map(toCourseCapacity)).toEqual([35, 40])
    })
})
