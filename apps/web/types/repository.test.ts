import { describe, expect, it } from "vitest"
import { mapRepositoryNodeDtoToRepoNode, type RepositoryNodeDto } from "./repository"

const dto = (over: Partial<RepositoryNodeDto> = {}): RepositoryNodeDto => ({
    publicId: "n1", name: "Guía", type: "Document", parentPublicId: null, depth: 0, sizeInBytes: 0, childrenCount: 0, hasChildren: false, createdAtUtc: "2026-12-21T00:00:00Z", ...over,
})

describe("mapRepositoryNodeDtoToRepoNode con documentos de Lenio Lab", () => {
    it("conserva la plantilla, el tipo y si está archivado", () => {
        const node = mapRepositoryNodeDtoToRepoNode(dto({ documentTemplateId: "t1", documentKind: "taller", isArchived: true, parentName: "Talleres" }))
        expect(node).toMatchObject({ origin: "lenio", documentTemplateId: "t1", documentKind: "taller", isArchived: true, parentName: "Talleres" })
    })

    it("un archivo subido no trae datos de Lab", () => {
        const node = mapRepositoryNodeDtoToRepoNode(dto({ type: "File", name: "a.pdf" }))
        expect(node.origin).toBe("upload")
        expect(node.documentTemplateId).toBeNull()
    })
})
