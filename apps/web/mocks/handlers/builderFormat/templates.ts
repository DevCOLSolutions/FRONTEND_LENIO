import { http, HttpResponse, delay } from "msw"
import { nanoid } from "nanoid"
import { Template } from "@/types/builderTemplate/template"
import { mockTemplates, mockTemplateVersions } from "./templates-data"
import { obtenerVersionPublicada, obtenerBorradorActivo } from "@/lib/builderTemplate/template-version-rules"

export const templatesHandlers = [
    // Listar (con filtro opcional por categoría)
    http.get("/api/templates", async ({ request }) => {
        await delay(400)
        const url = new URL(request.url)
        const categoria = url.searchParams.get("categoria")

        let items = mockTemplates
        if (categoria) items = items.filter((t) => t.categoria === categoria)

        // Adjuntamos info liviana de la versión publicada, sin traer el árbol completo
        const enriched = items.map((t) => {
            const versiones = mockTemplateVersions.filter((v) => v.templateId === t.id)
            const publicada = obtenerVersionPublicada(versiones)
            const borrador = obtenerBorradorActivo(versiones)
            return {
                ...t,
                tienePublicada: Boolean(publicada),
                tieneBorradorPendiente: Boolean(borrador),
            }
        })

        return HttpResponse.json({ items: enriched })
    }),

    // Detalle
    http.get("/api/templates/:nanoId", async ({ params }) => {
        await delay(300)
        const template = mockTemplates.find((t) => t.nanoId === params.nanoId)
        if (!template) return HttpResponse.json({ message: "Formato no encontrado" }, { status: 404 })
        return HttpResponse.json(template)
    }),

    // Crear
    http.post("/api/templates", async ({ request }) => {
        await delay(400)
        const body = (await request.json()) as Partial<Template>

        const nuevo: Template = {
            id: `tpl_${nanoid(6)}`,
            nanoId: nanoid(8),
            organizationId: body.organizationId ?? "org_1",
            nombre: body.nombre ?? "Formato sin nombre",
            descripcion: body.descripcion,
            categoria: body.categoria,
            generationStrategy: body.generationStrategy ?? "unico",
            frecuencia: body.frecuencia,
            creadoEn: new Date().toISOString(),
            creadoPor: "usr_1",
            modificadoEn: new Date().toISOString(),
        }

        mockTemplates.push(nuevo)
        return HttpResponse.json(nuevo, { status: 201 })
    }),

    // Editar metadata (nombre, categoría, etc. — NO el árbol, eso es TemplateVersion)
    // Editar metadata (nombre, categoría, etc. — NO el árbol, eso es TemplateVersion)
    http.put("/api/templates/:nanoId", async ({ params, request }) => {
        await delay(400)
        const index = mockTemplates.findIndex((t) => t.nanoId === params.nanoId)
        const actual = mockTemplates[index]

        if (index === -1 || !actual) {
            return HttpResponse.json({ message: "Formato no encontrado" }, { status: 404 })
        }

        const body = (await request.json()) as Partial<Template>

        const actualizado: Template = {
            ...actual,
            nombre: body.nombre ?? actual.nombre,
            descripcion: body.descripcion ?? actual.descripcion,
            categoria: body.categoria ?? actual.categoria,
            generationStrategy: body.generationStrategy ?? actual.generationStrategy,
            frecuencia: body.frecuencia ?? actual.frecuencia,
            modificadoEn: new Date().toISOString(),
        }

        mockTemplates[index] = actualizado
        return HttpResponse.json(actualizado)
    }),

    // Eliminar
    http.delete("/api/templates/:nanoId", async ({ params }) => {
        await delay(300)
        const index = mockTemplates.findIndex((t) => t.nanoId === params.nanoId)
        if (index === -1) return HttpResponse.json({ message: "Formato no encontrado" }, { status: 404 })

        mockTemplates.splice(index, 1) // este no necesita "actual", solo el índice — no marca error
        return HttpResponse.json({ success: true })
    })
]