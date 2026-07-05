import { http, HttpResponse, delay } from "msw"
import { Tarea } from "@/types/homeworks"

const mockTareas: Tarea[] = [
    {
        id: "tar_1",
        nanoId: "t1a2b3",
        titulo: "Taller de fracciones",
        descripcion: "Resolver los ejercicios del capítulo 3, páginas 45-48.",
        fechaLimite: "2026-07-10T23:59:00Z",
        fechaPublicacion: "2026-07-01T08:00:00Z",
        tipoEntrega: "archivo",
        asignadaA: "todos",
        estado: "published",
        claseId: "cls_1",
        creadoEn: "2026-07-01T08:00:00Z",
        modificadoEn: "2026-07-01T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_2",
        nanoId: "t4c5d6",
        titulo: "Exposición ecuaciones lineales",
        descripcion: "Preparar una exposición de 10 minutos.",
        fechaLimite: "2026-07-15T23:59:00Z",
        fechaPublicacion: "2026-07-01T08:00:00Z",
        tipoEntrega: "archivo-texto",
        asignadaA: "todos",
        estado: "published",
        claseId: "cls_1",
        creadoEn: "2026-07-01T08:00:00Z",
        modificadoEn: "2026-07-01T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_3",
        nanoId: "t7e8f9",
        titulo: "Ejercicios de refuerzo",
        descripcion: "Completar los ejercicios de refuerzo.",
        fechaLimite: "2026-06-30T23:59:00Z", // ya venció
        fechaPublicacion: "2026-07-02T08:00:00Z",
        tipoEntrega: "texto",
        asignadaA: "especificos",
        estudiantesIds: ["e7e8f9", "e7f8g9"],
        estado: "published",
        claseId: "cls_1",
        creadoEn: "2026-07-02T08:00:00Z",
        modificadoEn: "2026-07-02T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_4",
        nanoId: "t1b2c3",
        titulo: "Quiz sorpresa",
        descripcion: "Quiz sobre los temas vistos en el período.",
        fechaPublicacion: "2026-07-05T08:00:00Z",
        tipoEntrega: "sin-entrega",
        asignadaA: "todos",
        estado: "draft",
        claseId: "cls_1",
        creadoEn: "2026-07-03T08:00:00Z",
        modificadoEn: "2026-07-03T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_5",
        nanoId: "t4d5e6",
        titulo: "Proyecto final",
        descripcion: "Proyecto integrador del período.",
        fechaLimite: "2026-07-30T23:59:00Z",
        fechaPublicacion: "2026-07-08T08:00:00Z",
        scheduledAt: "2026-07-08T08:00:00Z",
        tipoEntrega: "archivo",
        asignadaA: "todos",
        estado: "scheduled",
        claseId: "cls_1",
        creadoEn: "2026-07-03T08:00:00Z",
        modificadoEn: "2026-07-03T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_6",
        nanoId: "t7f8g9",
        titulo: "Evaluación bimestral",
        descripcion: "Evaluación del segundo bimestre.",
        fechaLimite: "2026-06-20T23:59:00Z",
        fechaPublicacion: "2026-06-15T08:00:00Z",
        tipoEntrega: "sin-entrega",
        asignadaA: "todos",
        estado: "closed",
        claseId: "cls_1",
        creadoEn: "2026-06-10T08:00:00Z",
        modificadoEn: "2026-06-20T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "tar_7",
        nanoId: "t1c2d3",
        titulo: "Taller primer período",
        descripcion: "Taller del primer período académico.",
        fechaLimite: "2026-03-15T23:59:00Z",
        fechaPublicacion: "2026-03-01T08:00:00Z",
        tipoEntrega: "archivo",
        asignadaA: "todos",
        estado: "archived",
        claseId: "cls_1",
        creadoEn: "2026-03-01T08:00:00Z",
        modificadoEn: "2026-03-15T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
]

export const tareasHandlers = [
    http.get("/api/clases/:claseId/tareas", async ({ request, params }) => {
        await delay(400)
        const { claseId } = params
        const url = new URL(request.url)
        const estado = url.searchParams.get("estado")

        let items = mockTareas.filter((t) => t.claseId === claseId)
        if (estado) items = items.filter((t) => t.estado === estado)

        return HttpResponse.json({ items })
    }),

    http.get("/api/clases/:claseId/tareas/:nanoId", async ({ params }) => {
        await delay(300)
        const { nanoId } = params
        const tarea = mockTareas.find((t) => t.nanoId === nanoId)
        if (!tarea) return HttpResponse.json({ message: "Tarea no encontrada" }, { status: 404 })
        return HttpResponse.json(tarea)
    }),
]