import { http, HttpResponse, delay } from "msw"
import { Clase, ClassGradingSetupDto, CreateClassDto } from "@/types/classes"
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
        folderNodePublicId: "fld_class_root",
        sharedFolderNodePublicId: "fld_shared",
        privateFolderNodePublicId: "fld_private",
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
    {
        id: "cls_6",
        nanoId: "sj10a",
        codigo: "FIS10",
        nombre: "Física 10°A San José",
        descripcion: "Física mecánica para grado décimo del Colegio San José",
        nivelEducativo: "secundaria",
        grado: "10°",
        area: "Ciencias Naturales",
        lugar: "Laboratorio A",
        iconId: "emoji-science",
        paletteId: "navy",
        año: 2026,
        periodo: "2",
        estado: "activa",
        workspaceId: "x9m2k1",
        creadoEn: "2026-01-20T08:00:00Z",
        modificadoEn: "2026-06-21T10:00:00Z",
        cantidadEstudiantes: 30
    },
    {
        id: "cls_7",
        nanoId: "sj11b",
        codigo: "QUIM11",
        nombre: "Química 11°B San José",
        descripcion: "Química orgánica para grado undécimo del Colegio San José",
        nivelEducativo: "media",
        grado: "11°",
        area: "Ciencias Naturales",
        lugar: "Laboratorio B",
        iconId: "emoji-globe",
        paletteId: "forest",
        año: 2026,
        periodo: "2",
        estado: "activa",
        workspaceId: "x9m2k1",
        creadoEn: "2026-01-22T08:00:00Z",
        modificadoEn: "2026-06-25T11:00:00Z",
        cantidadEstudiantes: 27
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
    http.get("/api/v1/classes", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const estado = url.searchParams.get("estado")
        const año = url.searchParams.get("año") || url.searchParams.get("academicYear")
        const workspaceId = request.headers.get("X-Workspace-Id") || url.searchParams.get("workspaceId")

        let items = mockClases

        if (workspaceId) {
            items = items.filter((c) => c.workspaceId === workspaceId || workspaceId === "DUTlRVSkJX3QNYZZqWi4C" || workspaceId === "f6as5a1")
        }

        if (estado) {
            items = items.filter((c) => c.estado === estado)
        }

        if (año) {
            items = items.filter((c) => c.año === parseInt(año))
        }

        return HttpResponse.json({ data: items, items })
    }),

    http.get("/classes", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const estado = url.searchParams.get("estado")
        const año = url.searchParams.get("año") || url.searchParams.get("academicYear")
        const workspaceId = request.headers.get("X-Workspace-Id") || url.searchParams.get("workspaceId")

        let items = mockClases

        if (workspaceId) {
            items = items.filter((c) => c.workspaceId === workspaceId || workspaceId === "DUTlRVSkJX3QNYZZqWi4C" || workspaceId === "f6as5a1")
        }

        if (estado) {
            items = items.filter((c) => c.estado === estado)
        }

        if (año) {
            items = items.filter((c) => c.año === parseInt(año))
        }

        return HttpResponse.json({ data: items, items })
    }),

    http.get("/api/clases", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const estado = url.searchParams.get("estado")
        const año = url.searchParams.get("año")
        const workspaceId = url.searchParams.get("workspaceId")

        let items = mockClases

        if (workspaceId) {
            items = items.filter((c) => c.workspaceId === workspaceId)
        }

        if (estado) {
            items = items.filter((c) => c.estado === estado)
        }

        if (año) {
            items = items.filter((c) => c.año === parseInt(año))
        }

        return HttpResponse.json({ items })
    }),

    // Obtener una clase por nanoId o id
    http.get("/api/v1/classes/:nanoId", async ({ params }) => {
        await delay(300)
        const clase = mockClases.find((c) => c.nanoId === params.nanoId || c.id === params.nanoId)

        if (!clase) {
            return HttpResponse.json({ message: "Clase no encontrada" }, { status: 404 })
        }

        return HttpResponse.json({ data: clase, ...clase })
    }),

    http.get("/classes/:nanoId", async ({ params }) => {
        await delay(300)
        const clase = mockClases.find((c) => c.nanoId === params.nanoId || c.id === params.nanoId)

        if (!clase) {
            return HttpResponse.json({ message: "Clase no encontrada" }, { status: 404 })
        }

        return HttpResponse.json({ data: clase, ...clase })
    }),

    // Obtener una clase por nanoId (compatibilidad)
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

    // Crear una nueva clase
    http.post("/api/v1/classes", async ({ request }) => {
        await delay(450)
        const body = (await request.json()) as CreateClassDto & { gradingScaleType?: number }
        const newNanoId = `cls_${Date.now().toString(36)}`
        const newClassDto = {
            id: newNanoId,
            workspaceId: "f6as5a1",
            name: body.name || "Nueva Clase",
            subject: body.subject || "General",
            grade: body.grade || "6°",
            academicYear: body.academicYear || 2026,
            teacherId: "usr_mock",
            description: body.description || null,
            colorHex: body.colorHex || "#3E8B76",
            icon: body.icon || "book",
            isArchived: false,
            minGrade: body.minGrade ?? 1.0,
            maxGrade: body.maxGrade ?? 5.0,
            passingGrade: body.passingGrade ?? 3.0,
            decimalPlaces: body.decimalPlaces ?? 1,
            gradingScaleType: body.gradingScaleType ?? 1,
            academicPeriodsCount: body.periods?.length || 4,
            enrolledStudentsCount: 0,
            createdAtUtc: new Date().toISOString(),
        }

        mockClases.unshift({
            id: newNanoId,
            nanoId: newNanoId,
            codigo: body.courseIdentifier || "NEW",
            nombre: body.name,
            descripcion: body.description,
            grado: body.grade || "6°",
            area: body.subject || "General",
            año: body.academicYear || 2026,
            estado: "activa",
            workspaceId: "f6as5a1",
            iconId: body.icon || "book",
            colorHex: body.colorHex || "#3E8B76",
            paletteId: body.colorHex || "forest",
            cantidadEstudiantes: 0,
            creadoEn: new Date().toISOString(),
        })

        return HttpResponse.json({ data: newClassDto })
    }),

    http.post("/classes", async ({ request }) => {
        await delay(450)
        const body = (await request.json()) as CreateClassDto & { gradingScaleType?: number }
        const newNanoId = `cls_${Date.now().toString(36)}`
        const newClassDto = {
            id: newNanoId,
            workspaceId: "f6as5a1",
            name: body.name || "Nueva Clase",
            subject: body.subject || "General",
            grade: body.grade || "6°",
            academicYear: body.academicYear || 2026,
            teacherId: "usr_mock",
            description: body.description || null,
            colorHex: body.colorHex || "#3E8B76",
            icon: body.icon || "book",
            isArchived: false,
            minGrade: body.minGrade ?? 1.0,
            maxGrade: body.maxGrade ?? 5.0,
            passingGrade: body.passingGrade ?? 3.0,
            decimalPlaces: body.decimalPlaces ?? 1,
            gradingScaleType: body.gradingScaleType ?? 1,
            academicPeriodsCount: body.periods?.length || 4,
            enrolledStudentsCount: 0,
            createdAtUtc: new Date().toISOString(),
        }

        mockClases.unshift({
            id: newNanoId,
            nanoId: newNanoId,
            codigo: body.courseIdentifier || "NEW",
            nombre: body.name,
            descripcion: body.description,
            grado: body.grade || "6°",
            area: body.subject || "General",
            año: body.academicYear || 2026,
            estado: "activa",
            workspaceId: "f6as5a1",
            iconId: body.icon || "book",
            colorHex: body.colorHex || "#3E8B76",
            paletteId: body.colorHex || "forest",
            cantidadEstudiantes: 0,
            creadoEn: new Date().toISOString(),
        })

        return HttpResponse.json({ data: newClassDto })
    }),

    // Configurar sistema de evaluación de la clase (grading-setup)
    http.put("/api/v1/classes/:classId/grading-setup", async ({ params, request }) => {
        await delay(350)
        const body = (await request.json()) as ClassGradingSetupDto
        const workspaceId = request.headers.get("X-Workspace-Id")
        return HttpResponse.json({
            data: {
                success: true,
                classId: params.classId,
                workspaceId,
                ...body,
            },
        })
    }),

    http.put("/classes/:classId/grading-setup", async ({ params, request }) => {
        await delay(350)
        const body = (await request.json()) as ClassGradingSetupDto
        const workspaceId = request.headers.get("X-Workspace-Id")
        return HttpResponse.json({
            data: {
                success: true,
                classId: params.classId,
                workspaceId,
                ...body,
            },
        })
    }),
]