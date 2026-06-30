import { http, HttpResponse } from "msw"

export const workspaceHandlers = [
    http.get("/api/workspaces/:nanoId", ({ params }) => {
        return HttpResponse.json({
            nanoId: params.nanoId,
            name: "Espacio de Andrés",
            type: "personal",
        })
    }),
]