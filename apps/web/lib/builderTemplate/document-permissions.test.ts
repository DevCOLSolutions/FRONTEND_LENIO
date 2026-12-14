import { describe, expect, it } from "vitest"
import { canManageDocument } from "./document-permissions"

describe("canManageDocument", () => {
    it("el autor puede gestionar su documento", () => {
        expect(canManageDocument({ authorId: "u1", userId: "u1", role: "Member" })).toBe(true)
    })
    it("otra persona no puede", () => {
        expect(canManageDocument({ authorId: "u1", userId: "u2", role: "Member" })).toBe(false)
    })
    it("owner y admin pueden gestionar documentos ajenos, sin importar las mayúsculas", () => {
        expect(canManageDocument({ authorId: "u1", userId: "u2", role: "Owner" })).toBe(true)
        expect(canManageDocument({ authorId: "u1", userId: "u2", role: "admin" })).toBe(true)
    })
    it("sin autor o sin sesión no se ofrece nada", () => {
        expect(canManageDocument({ authorId: null, userId: "u1" })).toBe(false)
        expect(canManageDocument({ authorId: "u1", userId: undefined })).toBe(false)
    })
})
