import { describe, expect, it } from "vitest"
import { countNodeGrades } from "./count-node-grades"
import type { GradebookCellEntry, GradebookColumn } from "@/types/gradebook"

const column = (id: string, type: "Group" | "Leaf", parentId: string | null) => ({ id, type, parentId, name: id }) as GradebookColumn
const columns = [column("eje", "Group", null), column("ins", "Group", "eje"), column("a1", "Leaf", "ins"), column("otra", "Leaf", null)]
const grade = (nodeId: string, score: number | null) => ({ nodeId, studentId: "s", score }) as GradebookCellEntry

describe("countNodeGrades", () => {
    it("cuenta las notas de todo lo que cuelga del eje", () => {
        expect(countNodeGrades(columns[0]!, columns, [grade("a1", 4), grade("a1", 0), grade("a1", null), grade("otra", 5)])).toBe(2)
    })

    it("es cero si no hay notas", () => {
        expect(countNodeGrades(columns[0]!, columns, [grade("otra", 5)])).toBe(0)
    })
})
