import { http, HttpResponse, delay } from "msw"
import { RepoNode } from "@/types/RepoNode"
import { Section } from "@/components/application/repository/repository-container"

const CURRENT_USER_ID = "usr_k7x9m2"

const mockNodes: RepoNode[] = [
    {
        id: "f1",
        parentId: null,
        name: "Clases 7°",
        type: "folder",
        size: null,
        modifiedAt: "2026-06-25T10:00:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: true,
        isDeleted: false,
        paletteId: "forest",
    },
    {
        id: "f2",
        parentId: null,
        name: "Evaluaciones",
        type: "folder",
        size: null,
        modifiedAt: "2026-06-20T14:30:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: true,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
        paletteId: "amber",
    },
    {
        id: "d1",
        parentId: null,
        name: "Planeación bimestre 2.docx",
        type: "document",
        size: 245000,
        modifiedAt: "2026-06-28T09:15:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: true,
        isDeleted: false,
    },
    {
        id: "n1",
        parentId: null,
        name: "Ideas para feria de ciencias",
        type: "note",
        size: null,
        modifiedAt: "2026-06-29T16:45:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
    },
    {
        id: "d3",
        parentId: null,
        name: "Rúbrica proyecto final.xlsx",
        type: "document",
        size: 89000,
        modifiedAt: "2026-06-27T13:20:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
    },
    {
        id: "d4",
        parentId: null,
        name: "Acta reunión de área.docx",
        type: "document",
        size: 156000,
        modifiedAt: "2026-06-10T08:45:00Z",
        owner: { id: "usr_x9m2k1", name: "Laura Gómez" },
        isShared: false,
        sharedWithMe: true, // Laura te compartió esto a ti
        isFavorite: false,
        isDeleted: false,
    },
    {
        id: "fmt1",
        parentId: null,
        name: "Formato de asistencia.format",
        type: "format",
        size: 12000,
        modifiedAt: "2026-06-18T09:00:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
    },
    {
        id: "d5",
        parentId: null,
        name: "Examen diagnóstico.pdf",
        type: "document",
        size: 320000,
        modifiedAt: "2026-05-30T11:10:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: true,
    },
    // contenido dentro de "Clases 7°"
    {
        id: "d2",
        parentId: "f1",
        name: "Guía taller fracciones.pdf",
        type: "document",
        size: 1200000,
        modifiedAt: "2026-06-22T11:00:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
    },
    {
        id: "f3",
        parentId: null,
        name: "Talleres compartidos",
        type: "folder",
        size: null,
        modifiedAt: "2026-06-15T08:00:00Z",
        owner: { id: "usr_x9m2k1", name: "Laura Gómez" },
        isShared: false,
        sharedWithMe: true, // carpeta de Laura compartida contigo
        isFavorite: false,
        isDeleted: false,
        paletteId: "navy",
    },
    {
        id: "n2",
        parentId: "f1",
        name: "Notas de seguimiento grupo A",
        type: "note",
        size: null,
        modifiedAt: "2026-06-24T15:30:00Z",
        owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
        isShared: false,
        sharedWithMe: false,
        isFavorite: false,
        isDeleted: false,
    },
]
export const repositorioHandlers = [
    http.get("/api/repositorio", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const parentId = url.searchParams.get("parentId")
        const section = url.searchParams.get("section") as Section | null

        const normalizedParentId = parentId === "null" || !parentId ? null : parentId

        let items: RepoNode[] = []

        switch (section) {
            case "shared":
                items = mockNodes.filter((node) => node.sharedWithMe && !node.isDeleted)
                break

            case "favorites":
                items = mockNodes.filter(
                    (node) => node.isFavorite && node.owner.id === CURRENT_USER_ID && !node.isDeleted
                )
                break

            case "recent":
                items = mockNodes
                    .filter((node) => node.owner.id === CURRENT_USER_ID && !node.isDeleted)
                    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())
                    .slice(0, 10)
                break

            case "trash":
                items = mockNodes.filter(
                    (node) => node.owner.id === CURRENT_USER_ID && node.isDeleted
                )
                break

            case "mine":
            default:
                items = mockNodes.filter(
                    (node) =>
                        node.owner.id === CURRENT_USER_ID &&
                        node.parentId === normalizedParentId &&
                        !node.isDeleted
                )
                break
        }

        return HttpResponse.json({ items })
    }),
]