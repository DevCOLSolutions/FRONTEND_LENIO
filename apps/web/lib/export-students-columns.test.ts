import { describe, expect, it } from "vitest"
import { AVAILABLE_COLUMNS, exportColumnsFor } from "./export-students-table"

describe("exportColumnsFor", () => {
    it("en un espacio personal no ofrece código, documento ni acudiente", () => {
        const ids = exportColumnsFor(false).map((c) => c.id)
        expect(ids).not.toContain("codigo")
        expect(ids).not.toContain("document")
        expect(ids).not.toContain("guardian")
        expect(ids).toContain("email")
    })
    it("en uno institucional las ofrece todas", () => {
        expect(exportColumnsFor(true)).toEqual(AVAILABLE_COLUMNS)
    })
})
