import { http, HttpResponse, delay } from "msw"
import {
    RepositoryNodeDto,
    RepositoryBreadcrumbDto,
    RepositoryStorageDto,
    RepositoryNodeType,
    TrashNodeItem,
    CreateFolderDto,
    CompleteUploadRequest,
} from "@/types/repository"

const CURRENT_USER_ID = "usr_k7x9m2"

// Nodos para el nuevo controlador RepositoryController (/api/v1/repository/...)
const mockRepositoryNodes: RepositoryNodeDto[] = [
    // 1. NIVEL RAÍZ DEL WORKSPACE (parentPublicId: null)
    {
        publicId: "fld_year_2026",
        name: "2026",
        type: "Folder",
        parentPublicId: null,
        description: "Año lectivo 2026",
        color: "forest",
        icon: "folder",
        depth: 0,
        sizeInBytes: 15400000,
        childrenCount: 2,
        hasChildren: true,
        createdAtUtc: "2026-01-01T00:00:00Z",
        lastModifiedAtUtc: "2026-06-25T10:00:00Z",
    },
    {
        publicId: "fld_institucional",
        name: "Documentos Institucionales",
        type: "Folder",
        parentPublicId: null,
        description: "Reglamentos y formatos institucionales",
        color: "navy",
        icon: "folder",
        depth: 0,
        sizeInBytes: 8900000,
        childrenCount: 2,
        hasChildren: true,
        createdAtUtc: "2026-01-10T00:00:00Z",
        lastModifiedAtUtc: "2026-06-20T14:30:00Z",
    },
    {
        publicId: "fld_politica_curricular",
        name: "Política curricular Colombiana Vigente",
        type: "Folder",
        parentPublicId: null,
        description: "Estándares y Derechos Básicos de Aprendizaje (DBA) oficiales del MEN",
        color: "forest",
        icon: "folder",
        depth: 0,
        sizeInBytes: 12800000,
        childrenCount: 4,
        hasChildren: true,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: "2026-06-25T10:00:00Z",
    },
    {
        publicId: "fld_pol_general",
        name: "General",
        type: "Folder",
        parentPublicId: "fld_politica_curricular",
        description: "Lineamientos generales y normatividad",
        color: "navy",
        icon: "folder",
        depth: 1,
        sizeInBytes: 1500000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
    },
    {
        publicId: "fld_pol_mat",
        name: "Matemáticas",
        type: "Folder",
        parentPublicId: "fld_politica_curricular",
        description: "Estándares y DBA de Matemáticas",
        color: "forest",
        icon: "folder",
        depth: 1,
        sizeInBytes: 3450000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
    },
    {
        publicId: "fld_pol_len",
        name: "Lengua Castellana",
        type: "Folder",
        parentPublicId: "fld_politica_curricular",
        description: "Estándares y DBA de Lenguaje y Castellano",
        color: "purple",
        icon: "folder",
        depth: 1,
        sizeInBytes: 4120000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
    },
    {
        publicId: "fld_pol_cn",
        name: "Ciencias Naturales",
        type: "Folder",
        parentPublicId: "fld_politica_curricular",
        description: "Estándares y DBA de Ciencias Naturales y Educación Ambiental",
        color: "amber",
        icon: "folder",
        depth: 1,
        sizeInBytes: 3730000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
    },
    {
        publicId: "doc_pol_general",
        name: "Lineamientos Curriculares Generales (MEN) - Colombia.pdf",
        type: "Document",
        parentPublicId: "fld_pol_general",
        description: "Documento oficial de lineamientos generales del MEN",
        color: null,
        icon: null,
        depth: 2,
        sizeInBytes: 1500000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },
    {
        publicId: "doc_pol_dba_mat",
        name: "Derechos Básicos de Aprendizaje - Matemáticas (Colombia).pdf",
        type: "Document",
        parentPublicId: "fld_pol_mat",
        description: "Documento oficial de DBA en Matemáticas",
        color: null,
        icon: null,
        depth: 2,
        sizeInBytes: 3450000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },
    {
        publicId: "doc_pol_dba_cn",
        name: "Derechos Básicos de Aprendizaje - Ciencias Naturales (Colombia).pdf",
        type: "Document",
        parentPublicId: "fld_pol_cn",
        description: "Documento oficial de DBA en Ciencias Naturales y Educación Ambiental",
        color: null,
        icon: null,
        depth: 2,
        sizeInBytes: 3730000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-01-05T00:00:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },

    // 2. DENTRO DE "2026" (parentPublicId: "fld_year_2026")
    {
        publicId: "fld_class_root",
        name: "Matemáticas 7°A",
        type: "Folder",
        parentPublicId: "fld_year_2026",
        description: "Carpeta principal de la clase",
        color: "forest",
        icon: "folder",
        depth: 1,
        sizeInBytes: 2205000,
        childrenCount: 2,
        hasChildren: true,
        createdAtUtc: "2026-01-15T08:00:00Z",
        lastModifiedAtUtc: "2026-06-25T10:00:00Z",
    },
    {
        publicId: "fld_class_bio",
        name: "Biología 9°B",
        type: "Folder",
        parentPublicId: "fld_year_2026",
        description: "Carpeta de ciencias y biología",
        color: "amber",
        icon: "folder",
        depth: 1,
        sizeInBytes: 3400000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-01-20T08:00:00Z",
        lastModifiedAtUtc: "2026-06-22T10:00:00Z",
    },

    // 3. DENTRO DE "Matemáticas 7°A" (parentPublicId: "fld_class_root")
    {
        publicId: "fld_shared",
        name: "Shared",
        type: "Folder",
        parentPublicId: "fld_class_root",
        description: "Recursos y guías compartidas con los estudiantes",
        color: "blue",
        icon: "users",
        depth: 2,
        sizeInBytes: 1560000,
        childrenCount: 2,
        hasChildren: true,
        createdAtUtc: "2026-01-15T08:00:00Z",
        lastModifiedAtUtc: "2026-06-28T09:15:00Z",
    },
    {
        publicId: "fld_private",
        name: "Private",
        type: "Folder",
        parentPublicId: "fld_class_root",
        description: "Evaluaciones y notas privadas del docente",
        color: "amber",
        icon: "lock",
        depth: 2,
        sizeInBytes: 645000,
        childrenCount: 2,
        hasChildren: true,
        createdAtUtc: "2026-01-15T08:00:00Z",
        lastModifiedAtUtc: "2026-06-29T16:45:00Z",
    },

    // 4. DENTRO DE "Shared"
    {
        publicId: "doc_1",
        name: "Guía de Fracciones y Decimales.pdf",
        type: "Document",
        parentPublicId: "fld_shared",
        description: "Material de trabajo para el segundo periodo",
        color: null,
        icon: null,
        depth: 3,
        sizeInBytes: 1200000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-06-22T11:00:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },
    {
        publicId: "doc_2",
        name: "Taller Álgebra Básica.docx",
        type: "Document",
        parentPublicId: "fld_shared",
        description: "Ejercicios prácticos semana 4",
        color: null,
        icon: null,
        depth: 3,
        sizeInBytes: 360000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-06-25T14:20:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        extension: ".docx",
    },

    // 5. DENTRO DE "Private"
    {
        publicId: "doc_3",
        name: "Examen Bimestre 2 - Solucionario.pdf",
        type: "Document",
        parentPublicId: "fld_private",
        description: "Criterios de calificación",
        color: null,
        icon: null,
        depth: 3,
        sizeInBytes: 520000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-06-28T09:15:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },
    {
        publicId: "not_1",
        name: "Anotaciones pedagógicas.note",
        type: "Note",
        parentPublicId: "fld_private",
        description: "Observaciones del grupo 7°A",
        color: null,
        icon: null,
        depth: 3,
        sizeInBytes: 125000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-06-29T16:45:00Z",
        lastModifiedAtUtc: null,
    },

    // 6. DENTRO DE "Documentos Institucionales"
    {
        publicId: "fld_reglamentos",
        name: "Reglamentos y Resoluciones",
        type: "Folder",
        parentPublicId: "fld_institucional",
        description: "Manual de convivencia y resoluciones ministeriales",
        color: "navy",
        icon: "folder",
        depth: 1,
        sizeInBytes: 4500000,
        childrenCount: 1,
        hasChildren: true,
        createdAtUtc: "2026-02-01T00:00:00Z",
        lastModifiedAtUtc: "2026-05-15T10:00:00Z",
    },
    {
        publicId: "doc_convivencia",
        name: "Manual de Convivencia Escolar 2026.pdf",
        type: "Document",
        parentPublicId: "fld_reglamentos",
        description: "Versión oficial aprobada",
        color: null,
        icon: null,
        depth: 2,
        sizeInBytes: 4500000,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: "2026-02-05T00:00:00Z",
        lastModifiedAtUtc: null,
        mimeType: "application/pdf",
        extension: ".pdf",
    },
]

// Elementos en la papelera de reciclaje (Soft Deleted)
const mockTrashNodes: TrashNodeItem[] = [
    {
        publicId: "trash_doc_1",
        name: "Examen diagnóstico 2025.pdf",
        type: "Document",
        originalParentPublicId: "fld_class_root",
        originalPath: "2026 > Matemáticas 7°A > Evaluaciones",
        sizeInBytes: 320000,
        color: null,
        icon: null,
        deletedAtUtc: "2026-08-25T11:10:00Z",
        purgeScheduledAtUtc: "2026-09-24T11:10:00Z",
        daysRemaining: 25,
        deletedByUserId: CURRENT_USER_ID,
    },
    {
        publicId: "trash_fld_1",
        name: "Talleres Antiguos 2024",
        type: "Folder",
        originalParentPublicId: null,
        originalPath: "Raíz",
        sizeInBytes: 1540000,
        color: "navy",
        icon: "folder",
        deletedAtUtc: "2026-08-05T09:00:00Z",
        purgeScheduledAtUtc: "2026-09-04T09:00:00Z",
        daysRemaining: 5,
        deletedByUserId: CURRENT_USER_ID,
    },
    {
        publicId: "trash_doc_2",
        name: "Acta reunión extraordinaria borrador.docx",
        type: "Document",
        originalParentPublicId: "fld_institucional",
        originalPath: "Documentos Institucionales",
        sizeInBytes: 89000,
        color: null,
        icon: null,
        deletedAtUtc: "2026-07-31T14:30:00Z",
        purgeScheduledAtUtc: "2026-08-30T14:30:00Z",
        daysRemaining: 0,
        deletedByUserId: CURRENT_USER_ID,
    },
]

export const repositorioHandlers = [
    // 1. GET /api/v1/repository/nodes (con o sin parentId)
    http.get("/api/v1/repository/nodes", async ({ request }) => {
        await delay(150)
        const url = new URL(request.url)
        const parentId = url.searchParams.get("parentId")
        const normalizedParentId = parentId === "null" || !parentId ? null : parentId

        const filtered = mockRepositoryNodes.filter(
            (n) => (n.parentPublicId || null) === normalizedParentId
        )

        return HttpResponse.json({ data: filtered })
    }),

    // 2. GET /api/v1/repository/nodes/:nodeId
    http.get("/api/v1/repository/nodes/:nodeId", async ({ params }) => {
        await delay(100)
        const { nodeId } = params
        const found = mockRepositoryNodes.find((n) => n.publicId === nodeId)
        if (!found) {
            return HttpResponse.json({
                data: {
                    publicId: nodeId as string,
                    name: "Carpeta",
                    type: "Folder",
                    parentPublicId: null,
                    depth: 1,
                    sizeInBytes: 0,
                    childrenCount: 0,
                    hasChildren: false,
                    createdAtUtc: new Date().toISOString(),
                },
            })
        }
        return HttpResponse.json({ data: found })
    }),

    // 3. GET /api/v1/repository/nodes/:nodeId/breadcrumbs
    http.get("/api/v1/repository/nodes/:nodeId/breadcrumbs", async ({ params }) => {
        await delay(80)
        const { nodeId } = params
        const breadcrumbs: RepositoryBreadcrumbDto[] = []

        let current = mockRepositoryNodes.find((n) => n.publicId === nodeId)
        while (current) {
            breadcrumbs.unshift({
                publicId: current.publicId,
                name: current.name,
                depth: current.depth,
            })
            current = current.parentPublicId
                ? mockRepositoryNodes.find((n) => n.publicId === current?.parentPublicId)
                : undefined
        }

        if (breadcrumbs.length === 0 && nodeId) {
            breadcrumbs.push({
                publicId: nodeId as string,
                name: "Carpeta actual",
                depth: 1,
            })
        }

        return HttpResponse.json({ data: breadcrumbs })
    }),

    // 4. GET /api/v1/repository/storage
    http.get("/api/v1/repository/storage", async () => {
        await delay(80)
        const storage: RepositoryStorageDto = {
            usedBytes: 2450000000,
            maxBytes: 10737418240,
            usedPercentage: 23,
            planTier: "Pro",
            maxSeats: 50,
        }
        return HttpResponse.json({ data: storage })
    }),

    // 5. POST /api/v1/repository/folders
    http.post("/api/v1/repository/folders", async ({ request }) => {
        await delay(200)
        const body = (await request.json()) as CreateFolderDto
        const newFolder: RepositoryNodeDto = {
            publicId: `fld_${Date.now()}`,
            name: body.name || "Nueva carpeta",
            type: "Folder",
            parentPublicId: body.parentPublicId || null,
            description: body.description || null,
            color: body.color || "forest",
            icon: body.icon || "folder",
            depth: body.parentPublicId ? 2 : 1,
            sizeInBytes: 0,
            childrenCount: 0,
            hasChildren: false,
            createdAtUtc: new Date().toISOString(),
            lastModifiedAtUtc: null,
        }

        mockRepositoryNodes.push(newFolder)
        return HttpResponse.json({ data: newFolder }, { status: 201 })
    }),

    // 6. DELETE /api/v1/repository/nodes/:nodeId (Soft Delete - Mover a la papelera)
    http.delete("/api/v1/repository/nodes/:nodeId", async ({ params }) => {
        await delay(150)
        const { nodeId } = params
        const idx = mockRepositoryNodes.findIndex((n) => n.publicId === nodeId)
        if (idx !== -1) {
            const deleted = mockRepositoryNodes[idx]
            if (deleted) {
                mockRepositoryNodes.splice(idx, 1)
                mockTrashNodes.unshift({
                    publicId: deleted.publicId,
                    name: deleted.name,
                    type: (deleted.type || "File") as RepositoryNodeType,
                    originalParentPublicId: deleted.parentPublicId,
                    originalPath: deleted.materializedPath || "Raíz",
                    sizeInBytes: deleted.sizeInBytes || 0,
                    color: deleted.color || null,
                    icon: deleted.icon || null,
                    deletedAtUtc: new Date().toISOString(),
                    purgeScheduledAtUtc: new Date(Date.now() + 30 * 86400000).toISOString(),
                    daysRemaining: 30,
                    deletedByUserId: CURRENT_USER_ID,
                })
            }
        }
        return new HttpResponse(null, { status: 204 })
    }),

    // 7. GET /api/v1/repository/trash (Listar papelera)
    http.get("/api/v1/repository/trash", async () => {
        await delay(150)
        return HttpResponse.json({
            data: mockTrashNodes,
            isSuccess: true,
        })
    }),

    // 8. POST /api/v1/repository/trash/:nodeId/restore (Restaurar de papelera)
    http.post("/api/v1/repository/trash/:nodeId/restore", async ({ params }) => {
        await delay(150)
        const { nodeId } = params
        const idx = mockTrashNodes.findIndex((n) => n.publicId === nodeId)
        let restoredNode: RepositoryNodeDto | null = null

        if (idx !== -1) {
            const trashed = mockTrashNodes[idx]
            if (trashed) {
                mockTrashNodes.splice(idx, 1)
                restoredNode = {
                    publicId: trashed.publicId,
                    name: trashed.name,
                    type: trashed.type,
                    parentPublicId: trashed.originalParentPublicId,
                    description: null,
                    color: trashed.color,
                    icon: trashed.icon,
                    depth: 1,
                    sizeInBytes: trashed.sizeInBytes,
                    childrenCount: 0,
                    hasChildren: false,
                    createdAtUtc: new Date().toISOString(),
                    lastModifiedAtUtc: new Date().toISOString(),
                }
                mockRepositoryNodes.push(restoredNode)
            }
        }

        return HttpResponse.json({
            data: restoredNode,
            isSuccess: true,
        })
    }),

    // 9. DELETE /api/v1/repository/trash/:nodeId (Hard Delete individual)
    http.delete("/api/v1/repository/trash/:nodeId", async ({ params }) => {
        await delay(150)
        const { nodeId } = params
        const idx = mockTrashNodes.findIndex((n) => n.publicId === nodeId)
        if (idx !== -1) {
            mockTrashNodes.splice(idx, 1)
        }
        return new HttpResponse(null, { status: 204 })
    }),

    // 10. DELETE /api/v1/repository/trash (Vaciar papelera)
    http.delete("/api/v1/repository/trash", async () => {
        await delay(200)
        mockTrashNodes.length = 0
        return new HttpResponse(null, { status: 204 })
    }),

    // 11. POST /api/v1/repository/files/upload (Subida directa multipart)
    http.post("/api/v1/repository/files/upload", async ({ request }) => {
        await delay(250)
        let fileName = "Nuevo Archivo.pdf"
        let parentId: string | null = null
        let sizeInBytes = 1024 * 350
        let mimeType = "application/pdf"

        try {
            const formData = await request.formData()
            const file = formData.get("file") as File | null
            if (file && typeof file === "object") {
                fileName = file.name || fileName
                sizeInBytes = file.size || sizeInBytes
                mimeType = file.type || mimeType
            }
            const pId = formData.get("parentId")
            if (pId && pId !== "null") {
                parentId = String(pId)
            }
        } catch {
            // fallback
        }

        const ext = fileName.includes(".") ? `.${fileName.split(".").pop()}` : ""
        const newNode: RepositoryNodeDto = {
            publicId: `file_${Date.now()}`,
            name: fileName,
            type: "Document",
            parentPublicId: parentId,
            description: "Subido a Cloudflare R2",
            color: null,
            icon: null,
            depth: parentId ? 2 : 1,
            sizeInBytes,
            childrenCount: 0,
            hasChildren: false,
            createdAtUtc: new Date().toISOString(),
            lastModifiedAtUtc: null,
            mimeType,
            extension: ext,
        }

        mockRepositoryNodes.push(newNode)
        return HttpResponse.json({ data: newNode, isSuccess: true }, { status: 201 })
    }),

    // 12. POST /api/v1/repository/files/presigned-upload
    http.post("/api/v1/repository/files/presigned-upload", async () => {
        await delay(150)
        const filePublicId = `file_r2_${Date.now()}`
        return HttpResponse.json({
            data: {
                filePublicId,
                storageKey: `workspaces/default/${filePublicId}`,
                uploadUrl: `/api/v1/mock-r2-upload/${filePublicId}`,
                expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            },
            isSuccess: true,
        })
    }),

    // 13. PUT /api/v1/mock-r2-upload/:fileId (Simulación Cloudflare R2 PUT)
    http.put("/api/v1/mock-r2-upload/:fileId", async () => {
        await delay(300)
        return new HttpResponse(null, { status: 200 })
    }),

    // 14. POST /api/v1/repository/files/complete-upload
    http.post("/api/v1/repository/files/complete-upload", async ({ request }) => {
        await delay(150)
        const body = (await request.json()) as CompleteUploadRequest
        const ext = body.fileName?.includes(".") ? `.${body.fileName.split(".").pop()}` : ""
        const newNode: RepositoryNodeDto = {
            publicId: body.filePublicId || `file_${Date.now()}`,
            name: body.fileName || "Archivo R2",
            type: "Document",
            parentPublicId: body.parentPublicId || null,
            description: "Subido vía Cloudflare R2 presigned",
            color: null,
            icon: null,
            depth: body.parentPublicId ? 2 : 1,
            sizeInBytes: body.sizeInBytes || 1024 * 500,
            childrenCount: 0,
            hasChildren: false,
            createdAtUtc: new Date().toISOString(),
            lastModifiedAtUtc: null,
            mimeType: body.contentType || "application/octet-stream",
            extension: ext,
        }

        mockRepositoryNodes.push(newNode)
        return HttpResponse.json({ data: newNode, isSuccess: true }, { status: 201 })
    }),

    // 15. GET /api/v1/repository/files/:nodeId/download
    http.get("/api/v1/repository/files/:nodeId/download", async ({ params }) => {
        await delay(120)
        const { nodeId } = params
        const node = mockRepositoryNodes.find((n) => n.publicId === nodeId)
        const fileName = node?.name || "documento.pdf"
        return HttpResponse.json({
            data: {
                nodePublicId: nodeId as string,
                fileName,
                downloadUrl: `https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200`,
                mimeType: node?.mimeType || "application/pdf",
                sizeInBytes: node?.sizeInBytes || 1024 * 400,
                expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            },
            isSuccess: true,
        })
    }),

    // 16. GET /api/v1/repository/files/:nodeId/preview
    http.get("/api/v1/repository/files/:nodeId/preview", async ({ params }) => {
        await delay(100)
        const { nodeId } = params
        const node = mockRepositoryNodes.find((n) => n.publicId === nodeId)
        const fileName = node?.name || "documento.pdf"
        const isImage =
            node?.mimeType?.startsWith("image/") ||
            fileName.endsWith(".png") ||
            fileName.endsWith(".jpg")
        return HttpResponse.json({
            data: {
                nodePublicId: nodeId as string,
                fileName,
                previewUrl: isImage
                  ? "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200"
                  : "/sample.pdf",
                mimeType: node?.mimeType || (isImage ? "image/jpeg" : "application/pdf"),
                sizeInBytes: node?.sizeInBytes || 1024 * 400,
                expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            },
            isSuccess: true,
        })
    }),

    http.get("/repository/files/:nodeId/preview", async ({ params }) => {
        await delay(100)
        const { nodeId } = params
        const node = mockRepositoryNodes.find((n) => n.publicId === nodeId)
        const fileName = node?.name || "documento.pdf"
        const isImage =
            node?.mimeType?.startsWith("image/") ||
            fileName.endsWith(".png") ||
            fileName.endsWith(".jpg")
        return HttpResponse.json({
            data: {
                nodePublicId: nodeId as string,
                fileName,
                previewUrl: isImage
                  ? "https://images.unsplash.com/photo-1544717305-2782549b5136?w=1200"
                  : "/sample.pdf",
                mimeType: node?.mimeType || (isImage ? "image/jpeg" : "application/pdf"),
                sizeInBytes: node?.sizeInBytes || 1024 * 400,
                expiresAtUtc: new Date(Date.now() + 3600000).toISOString(),
            },
            isSuccess: true,
        })
    }),
]