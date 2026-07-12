import { http, HttpResponse, delay } from "msw"
import { Clase } from "@/types/classes"
import { RepoNode } from "@/types/RepoNode"

const mockClases: Clase[] = [
    {
        id: "cls_1",
        nanoId: "a1b2c3",
        lugar: "Sala 1",
        paletteId: "amber",
        codigo: "MAT7A",
        nombre: "Matemáticas 7°A",
        descripcion: "Clase de matemáticas para grado séptimo grupo A",
        nivelEducativo: "secundaria",
        grado: "7°",
        area: "Matemáticas",
        año: 2026,
        periodo: "2",
        estado: "activa",
        workspaceId: "f6as5a1",
        iconId: "emoji-globe",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-25T10:00:00Z",
        cantidadEstudiantes: 28,
        horario: [
            { dia: "martes", horaInicio: "06:50", horaFin: "08:20" },
            { dia: "jueves", horaInicio: "06:50", horaFin: "08:20" },
        ],
    },
    {
        id: "cls_2",
        nanoId: "d4e5f6",
        lugar: "Sala 2",
        paletteId: "forest",
        codigo: "MAT7B",
        nombre: "Matemáticas 7°B",
        descripcion: "Clase de matemáticas para grado séptimo grupo B",
        nivelEducativo: "secundaria",
        grado: "7°",
        area: "Matemáticas",
        año: 2026,
        periodo: "2",
        estado: "activa",
        workspaceId: "f6as5a1",
        iconId: "emoji-science",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-20T14:00:00Z",
        cantidadEstudiantes: 25
    },
    {
        id: "cls_3",
        nanoId: "g7h8i9",
        codigo: "MAT11",
        lugar: "Sala 3",
        paletteId: "navy",
        nombre: "Cálculo diferencial 11°",
        descripcion: "Introducción al cálculo diferencial para grado undécimo",
        nivelEducativo: "media",
        grado: "11°",
        area: "Matemáticas",
        año: 2026,
        periodo: "2",
        estado: "activa",
        workspaceId: "f6as5a1",
        creadoEn: "2026-01-15T08:00:00Z",
        iconId: "emoji-sport",
        modificadoEn: "2026-06-18T09:00:00Z",
        cantidadEstudiantes: 22
    },
    {
        id: "cls_4",
        nanoId: "j1k2l3",
        codigo: "CALC1",
        lugar: "Sala 4",
        paletteId: "lavender",
        nombre: "Cálculo I",
        descripcion: "Curso de cálculo diferencial e integral universitario",
        nivelEducativo: "universitario",
        grado: "Semestre 2",
        area: "Cálculo",
        año: 2026,
        periodo: "Semestre 1",
        estado: "activa",
        workspaceId: "f6as5a1",
        iconId: "emoji-art",
        creadoEn: "2026-02-01T08:00:00Z",
        modificadoEn: "2026-06-15T11:00:00Z",
        cantidadEstudiantes: 35
    },
    {
        id: "cls_5",
        nanoId: "m4n5o6",
        codigo: "MAT8",
        nombre: "Matemáticas 8°",
        descripcion: "Clase de matemáticas grado octavo — año anterior",
        nivelEducativo: "secundaria",
        grado: "8°",
        area: "Matemáticas",
        lugar: "Sala 5",
        iconId: "emoji-rocket",
        paletteId: "rose",
        año: 2025,
        periodo: "4",
        estado: "archivada",
        workspaceId: "f6as5a1",
        creadoEn: "2025-01-15T08:00:00Z",
        modificadoEn: "2025-11-30T16:00:00Z",
        cantidadEstudiantes: 32
    },
]

const mockClassFolders: Record<string, RepoNode[]> = {
    a1b2c3: [
        {
            id: "folder_shared_a1b2c3",
            parentId: null,
            name: "Compartido",
            type: "folder",
            size: null,
            modifiedAt: "2026-01-15T08:00:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: true,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
            paletteId: "forest",
        },
        {
            id: "folder_private_a1b2c3",
            parentId: null,
            name: "Privado",
            type: "folder",
            size: null,
            modifiedAt: "2026-01-15T08:00:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: false,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
            paletteId: "navy",
        },
    ],
}

const mockClassFilesContent: Record<string, RepoNode[]> = {
    folder_shared_a1b2c3: [
        {
            id: "pub_1",
            parentId: "folder_shared_a1b2c3",
            name: "Guías de Álgebra",
            type: "folder",
            size: null,
            modifiedAt: "2026-06-28T09:30:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: true,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
            paletteId: "amber",
        },
        {
            id: "pub_2",
            parentId: "folder_shared_a1b2c3",
            name: "Planeación Semana 1.pdf",
            type: "document",
            size: 2450000,
            modifiedAt: "2026-06-29T12:15:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: true,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
        },
    ],
    folder_private_a1b2c3: [
        {
            id: "pri_1",
            parentId: "folder_private_a1b2c3",
            name: "Evaluaciones",
            type: "folder",
            size: null,
            modifiedAt: "2026-06-26T11:00:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: false,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
            paletteId: "clay",
        },
        {
            id: "pri_2",
            parentId: "folder_private_a1b2c3",
            name: "Observaciones.docx",
            type: "document",
            size: 180000,
            modifiedAt: "2026-06-30T10:10:00Z",
            owner: { id: "usr_k7x9m2", name: "Andrés Castillo" },
            isShared: false,
            sharedWithMe: false,
            isFavorite: false,
            isDeleted: false,
        },
    ],
}

export const clasesHandlers = [
    // Listar clases del workspace
    http.get("/api/clases", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const estado = url.searchParams.get("estado")
        const año = url.searchParams.get("año")

        let items = mockClases

        if (estado) {
            items = items.filter((c) => c.estado === estado)
        }

        if (año) {
            items = items.filter((c) => c.año === parseInt(año))
        }

        return HttpResponse.json({ items })
    }),

    // Obtener una clase por nanoId
    http.get("/api/clases/:nanoId", async ({ params }) => {
        await delay(300)
        const clase = mockClases.find((c) => c.nanoId === params.nanoId)

        if (!clase) {
            return HttpResponse.json({ message: "Clase no encontrada" }, { status: 404 })
        }

        return HttpResponse.json(clase)
    }),

    http.get("/api/clases/:classId/files", async ({ request, params }) => {
        await delay(300)
        const { classId } = params
        const url = new URL(request.url)
        const parentId = url.searchParams.get("parentId")

        // si no hay parentId o es null, devuelve las dos carpetas raíz
        if (!parentId || parentId === "null") {
            const folders = mockClassFolders[classId as string]
            if (!folders) return HttpResponse.json({ message: "Clase no encontrada" }, { status: 404 })
            return HttpResponse.json(folders)
        }

        // si hay parentId, devuelve el contenido de esa carpeta
        const content = mockClassFilesContent[parentId] ?? []
        return HttpResponse.json(content)
    }),
]