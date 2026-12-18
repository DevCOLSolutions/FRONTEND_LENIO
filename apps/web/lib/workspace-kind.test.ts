import { describe, expect, it } from "vitest"
import { workspaceKindOf } from "./workspace-kind"

describe("workspaceKindOf", () => {
    it.each([
        ["Personal", "personal"],
        ["personal", "personal"],
        ["Collaborative", "collaborative"],
        ["collaborative", "collaborative"],
        ["Institutional", "institutional"],
        ["institutional", "institutional"],
        [2, "institutional"],
        [1, "collaborative"],
    ])("%s → %s", (type, kind) => {
        expect(workspaceKindOf(type)).toBe(kind)
    })

    it("sin tipo conocido se trata como personal", () => {
        expect(workspaceKindOf(undefined)).toBe("personal")
        expect(workspaceKindOf("")).toBe("personal")
    })
})
