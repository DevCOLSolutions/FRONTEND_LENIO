import { describe, expect, it } from "vitest"
import { EMOJI_BY_ID, EMOJI_CATEGORIES, emojiIconId } from "./emoji-catalog"
import { DEFAULT_WORKSPACE_ICON_ID, resolveWorkspaceIconId, WORKSPACE_ICON_BY_ID, WORKSPACE_ICON_CATEGORIES } from "./workspace-icon-catalog"
import { suggestClassEmojiId, SUGGESTION_EMOJIS } from "./emoji-suggest"

describe("catálogo de íconos", () => {
    it("los ids de emoji son estables y caben en 50 caracteres", () => {
        expect(emojiIconId("📐")).toBe("emoji-1f4d0")
        expect(emojiIconId("✏️")).toBe("emoji-270f")
        expect(emojiIconId("🇬🇧")).toBe("emoji-1f1ec-1f1e7")
        for (const id of EMOJI_BY_ID.keys()) expect(id.length).toBeLessThanOrEqual(50)
    })

    it("no repite ids dentro de una categoría", () => {
        for (const c of EMOJI_CATEGORIES) expect(new Set(c.items.map((i) => i.id)).size).toBe(c.items.length)
        for (const c of WORKSPACE_ICON_CATEGORIES) expect(new Set(c.items.map((i) => i.id)).size).toBe(c.items.length)
    })

    it("todos los íconos de espacio existen", () => {
        for (const i of WORKSPACE_ICON_BY_ID.values()) expect(i.icon).toBeTruthy()
    })

    it("todo emoji sugerido está en el catálogo", () => {
        for (const emoji of SUGGESTION_EMOJIS) expect(EMOJI_BY_ID.has(emojiIconId(emoji))).toBe(true)
    })

    it("sugiere el emoji según la materia", () => {
        expect(suggestClassEmojiId("Matemáticas 9A")).toBe(emojiIconId("📐"))
        expect(suggestClassEmojiId("Educación física")).toBe(emojiIconId("⚽"))
        expect(suggestClassEmojiId("Ciencias sociales")).toBe(emojiIconId("🏛️"))
        expect(suggestClassEmojiId("Ciencias naturales")).toBe(emojiIconId("🔬"))
        expect(suggestClassEmojiId("Algo desconocido")).toBeNull()
    })
})

describe("ícono del espacio al guardar", () => {
    it("un espacio sin ícono (\"default\", vacío o nulo) usa el ícono por defecto, que el servidor sí acepta", () => {
        expect(resolveWorkspaceIconId("default")).toBe(DEFAULT_WORKSPACE_ICON_ID)
        expect(resolveWorkspaceIconId("")).toBe(DEFAULT_WORKSPACE_ICON_ID)
        expect(resolveWorkspaceIconId(null)).toBe(DEFAULT_WORKSPACE_ICON_ID)
        expect(resolveWorkspaceIconId(undefined)).toBe(DEFAULT_WORKSPACE_ICON_ID)
        expect(WORKSPACE_ICON_BY_ID.has(DEFAULT_WORKSPACE_ICON_ID)).toBe(true)
    })

    it("un ícono elegido se conserva tal cual", () => {
        expect(resolveWorkspaceIconId("lucide-school")).toBe("lucide-school")
    })
})
