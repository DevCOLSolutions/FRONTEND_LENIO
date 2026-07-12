import { http, HttpResponse, delay } from "msw"
import { Sesion } from "@/types/sesion"

const mockSesiones: Sesion[] = [
    {
        id: "ses_1",
        nanoId: "s1a2b3",
        claseId: "cls_1",
        fecha: "2026-07-01",
        horaInicio: "06:50",
        horaFin: "08:20",
        tomada: true,
        asistencias: [
            { estudianteId: "est_1", nombre: "Juan", apellido: "Pérez", estado: "presente" },
            { estudianteId: "est_2", nombre: "María", apellido: "López", estado: "presente" },
            { estudianteId: "est_3", nombre: "Carlos", apellido: "Ruiz", estado: "ausente" },
            { estudianteId: "est_4", nombre: "Valentina", apellido: "García", estado: "presente" },
            { estudianteId: "est_5", nombre: "Santiago", apellido: "Martínez", estado: "tarde" },
            { estudianteId: "est_6", nombre: "Isabella", apellido: "Torres", estado: "excusa" },
        ],
    },
    {
        id: "ses_2",
        nanoId: "s4c5d6",
        claseId: "cls_1",
        fecha: "2026-07-03",
        horaInicio: "06:50",
        horaFin: "08:20",
        tomada: true,
        asistencias: [
            { estudianteId: "est_1", nombre: "Juan", apellido: "Pérez", estado: "presente" },
            { estudianteId: "est_2", nombre: "María", apellido: "López", estado: "tarde" },
            { estudianteId: "est_3", nombre: "Carlos", apellido: "Ruiz", estado: "ausente" },
            { estudianteId: "est_4", nombre: "Valentina", apellido: "García", estado: "presente" },
            { estudianteId: "est_5", nombre: "Santiago", apellido: "Martínez", estado: "presente" },
            { estudianteId: "est_6", nombre: "Isabella", apellido: "Torres", estado: "ausente" },
        ],
    },
    {
        id: "ses_3",
        nanoId: "s7e8f9",
        claseId: "cls_1",
        fecha: "2026-07-08",
        horaInicio: "06:50",
        horaFin: "08:20",
        tomada: false,
        asistencias: [],
    },
    {
        id: "ses_4",
        nanoId: "s1b2c3",
        claseId: "cls_1",
        fecha: "2026-07-10",
        horaInicio: "06:50",
        horaFin: "08:20",
        tomada: false,
        asistencias: [],
    },
]

export const sesionesHandlers = [
    http.get("/api/clases/:claseId/sesiones", async ({ request, params }) => {
        await delay(400)
        const { claseId } = params
        const url = new URL(request.url)
        const semana = url.searchParams.get("semana") // "2026-07-07" primer día de la semana

        let items = mockSesiones.filter((s) => s.claseId === claseId)

        if (semana) {
            const inicio = new Date(semana)
            const fin = new Date(semana)
            fin.setDate(fin.getDate() + 6)

            items = items.filter((s) => {
                const fecha = new Date(s.fecha)
                return fecha >= inicio && fecha <= fin
            })
        }

        return HttpResponse.json({ items })
    }),

    http.get("/api/clases/:claseId/sesiones/:nanoId", async ({ params }) => {
        await delay(300)
        const { nanoId } = params
        const sesion = mockSesiones.find((s) => s.nanoId === nanoId)
        if (!sesion) return HttpResponse.json({ message: "Sesión no encontrada" }, { status: 404 })
        return HttpResponse.json(sesion)
    }),
]