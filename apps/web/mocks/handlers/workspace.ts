import { http, HttpResponse } from "msw"

const mockWorkspaces: Record<string, any> = {
    DUTlRVSkJX3QNYZZqWi4C: {
        nanoId: "DUTlRVSkJX3QNYZZqWi4C",
        publicId: "DUTlRVSkJX3QNYZZqWi4C",
        name: "Espacio Docente",
        type: "personal",
        paletteId: "sage",
        iconId: "emoji-rocket",
    },
    f6as5a1: {
        nanoId: "f6as5a1",
        publicId: "f6as5a1",
        name: "Espacio de Andrés",
        type: "personal",
        paletteId: "sage",
        iconId: "emoji-rocket",
    },
    x9m2k1: {
        nanoId: "x9m2k1",
        publicId: "x9m2k1",
        name: "Colegio San José",
        institutionName: "Colegio San José",
        campus: "Sede Principal",
        institutionType: "Colegio Privado",
        educationalLevels: ["preschool", "primary", "secondary", "middle"],
        schedule: "Jornada Única",
        daneCode: "105001001234",
        nit: "890.123.456-7",
        calendar: "A",
        country: "Colombia",
        department: "Antioquia",
        city: "Medellín",
        address: "Calle 10 # 20-30",
        contactName: "Rectoría",
        contactEmail: "contacto@sanjose.edu.co",
        contactPhone: "+57 300 123 4567",
        website: "https://sanjose.edu.co",
        description: "Institución educativa comprometida con la excelencia y la formación integral.",
        type: "institutional",
        paletteId: "navy",
        iconId: "building",
    },
}

function getOrInitWorkspace(nanoId: string) {
    if (!mockWorkspaces[nanoId]) {
        mockWorkspaces[nanoId] = {
            nanoId,
            publicId: nanoId,
            name: `Institución ${nanoId}`,
            institutionName: `Institución Educativa ${nanoId}`,
            campus: "Sede Principal",
            institutionType: "Colegio Privado",
            educationalLevels: ["preschool", "primary", "secondary", "middle"],
            schedule: "Jornada Única",
            daneCode: "",
            nit: "",
            calendar: "A",
            country: "Colombia",
            department: "",
            city: "",
            address: "",
            contactName: "",
            contactEmail: "",
            contactPhone: "",
            website: "",
            description: "",
            logoUrl: null,
            type: "institutional",
            paletteId: "sage",
            iconId: "emoji-school",
        }
    }
    return mockWorkspaces[nanoId]
}

export const workspaceHandlers = [
    http.get("/api/v1/workspaces/:nanoId", ({ params }) => {
        const nanoId = params.nanoId as string
        return HttpResponse.json(getOrInitWorkspace(nanoId))
    }),
    http.get("/workspaces/:nanoId", ({ params }) => {
        const nanoId = params.nanoId as string
        return HttpResponse.json(getOrInitWorkspace(nanoId))
    }),
    http.get("/api/workspaces/:nanoId", ({ params }) => {
        const nanoId = params.nanoId as string
        return HttpResponse.json(getOrInitWorkspace(nanoId))
    }),
    http.put("/api/v1/workspaces/:nanoId", async ({ params, request }) => {
        const nanoId = params.nanoId as string
        const body = (await request.json()) as any
        const current = getOrInitWorkspace(nanoId)
        const updated = { ...current, ...body, nanoId, publicId: nanoId }
        mockWorkspaces[nanoId] = updated
        return HttpResponse.json(updated)
    }),
    http.put("/workspaces/:nanoId", async ({ params, request }) => {
        const nanoId = params.nanoId as string
        const body = (await request.json()) as any
        const current = getOrInitWorkspace(nanoId)
        const updated = { ...current, ...body, nanoId, publicId: nanoId }
        mockWorkspaces[nanoId] = updated
        return HttpResponse.json(updated)
    }),
    http.put("/api/workspaces/:nanoId", async ({ params, request }) => {
        const nanoId = params.nanoId as string
        const body = (await request.json()) as any
        const current = getOrInitWorkspace(nanoId)
        const updated = { ...current, ...body, nanoId, publicId: nanoId }
        mockWorkspaces[nanoId] = updated
        return HttpResponse.json(updated)
    }),
]