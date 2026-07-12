import { http, HttpResponse, delay } from "msw"
import { nanoid } from "nanoid"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplatePage } from "@/types/builderTemplate/template-page"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { mockTemplateVersions } from "./templates-data"
import { obtenerVersionPublicada, obtenerBorradorActivo } from "@/lib/builderTemplate/template-version-rules"

export const templateVersionsHandlers = [
    // Listar versiones de un formato
    http.get("/api/templates/:templateId/versions", async ({ params }) => {
        await delay(300)
        const items = mockTemplateVersions.filter((v) => v.templateId === params.templateId)
        return HttpResponse.json({ items })
    }),

    // Obtener la versión publicada (atajo usado por el modo lectura/relleno)
    http.get("/api/templates/:templateId/versions/published", async ({ params }) => {
        await delay(300)

        console.log("templateId:", params.templateId)
        console.log("Todas las versiones:", mockTemplateVersions)

        const versiones = mockTemplateVersions.filter(
            (v) => v.templateId === params.templateId
        )

        console.log("Versiones encontradas:", versiones)

        const publicada = obtenerVersionPublicada(versiones)

        console.log("Publicada:", publicada)

        if (!publicada) {
            return HttpResponse.json(
                { message: "No hay versión publicada" },
                { status: 404 }
            )
        }

        return HttpResponse.json(publicada)
    }),

    // Obtener una versión específica
    http.get("/api/templates/:templateId/versions/:versionId", async ({ params }) => {
        await delay(300)
        const version = mockTemplateVersions.find(
            (v) => v.templateId === params.templateId && v.id === params.versionId
        )
        if (!version) return HttpResponse.json({ message: "Versión no encontrada" }, { status: 404 })
        return HttpResponse.json(version)
    }),



    // Crear/actualizar el borrador (autoguardado del builder)
    // Si ya existe un borrador para este template, lo actualiza. Si no, lo crea.
    http.put("/api/templates/:templateId/versions/draft", async ({ params, request }) => {
        await delay(300)
        const body = (await request.json()) as {
            root: TemplateNode
            page: TemplatePage
            variables: TemplateVariable[]
        }

        const versiones = mockTemplateVersions.filter((v) => v.templateId === params.templateId)
        const borradorExistente = obtenerBorradorActivo(versiones)

        if (borradorExistente) {
            const index = mockTemplateVersions.findIndex((v) => v.id === borradorExistente.id)
            mockTemplateVersions[index] = {
                ...borradorExistente,
                root: body.root,
                page: body.page,
                variables: body.variables,
            }
            return HttpResponse.json(mockTemplateVersions[index])
        }

        const publicada = obtenerVersionPublicada(versiones)
        const nuevaVersion = {
            id: `tplv_${nanoid(6)}`,
            templateId: params.templateId as string,
            version: (publicada?.version ?? 0) + 1,
            status: "borrador" as const,
            root: body.root,
            page: body.page,
            variables: body.variables,
            creadoEn: new Date().toISOString(),
            creadoPor: "usr_1",
        }

        mockTemplateVersions.push(nuevaVersion)
        return HttpResponse.json(nuevaVersion, { status: 201 })
    }),

    // Publicar: el borrador pasa a publicado, la publicada anterior pasa a archivada
    http.post("/api/templates/:templateId/versions/:versionId/publish", async ({ params }) => {
        await delay(400)
        const versiones = mockTemplateVersions.filter((v) => v.templateId === params.templateId)
        const borrador = versiones.find((v) => v.id === params.versionId)

        if (!borrador) return HttpResponse.json({ message: "Versión no encontrada" }, { status: 404 })
        if (borrador.status !== "borrador") {
            return HttpResponse.json({ message: "Solo se puede publicar un borrador" }, { status: 400 })
        }

        const publicadaActual = obtenerVersionPublicada(versiones)
        if (publicadaActual) {
            const idx = mockTemplateVersions.findIndex((v) => v.id === publicadaActual.id)
            const versionAArchivar = mockTemplateVersions[idx]
            if (idx !== -1 && versionAArchivar) {
                mockTemplateVersions[idx] = {
                    ...versionAArchivar,
                    status: "archivado",
                    archivadoEn: new Date().toISOString(),
                }
            }
        }

        const idxBorrador = mockTemplateVersions.findIndex((v) => v.id === borrador.id)
        const versionABorrador = mockTemplateVersions[idxBorrador]
        if (idxBorrador === -1 || !versionABorrador) {
            return HttpResponse.json({ message: "Error al publicar" }, { status: 500 })
        }

        mockTemplateVersions[idxBorrador] = {
            ...versionABorrador,
            status: "publicado",
            publicadoEn: new Date().toISOString(),
        }

        return HttpResponse.json(mockTemplateVersions[idxBorrador])
    }),
]