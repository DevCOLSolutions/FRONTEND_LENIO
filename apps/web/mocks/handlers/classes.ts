import { http, HttpResponse, delay } from "msw"
import { Clase } from "@/types/classes"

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
        cantidadEstudiantes: 28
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
]