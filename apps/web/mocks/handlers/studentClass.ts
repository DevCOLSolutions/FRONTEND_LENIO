import { Estudiante } from "@/types/student"
import { http, HttpResponse, delay } from "msw"

const mockEstudiantes: Estudiante[] = [
    {
        id: "est_1",
        nanoId: "e1a2b3",
        nombre: "Juan",
        apellido: "Pérez",
        promedio: 4.2,
        asistencia: 92,
        desempeno: "alto",
        estado: "al-dia",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-25T10:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_2",
        nanoId: "e4c5d6",
        nombre: "María",
        apellido: "López",
        promedio: 3.1,
        asistencia: 78,
        desempeno: "basico",
        estado: "al-dia",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-20T14:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_3",
        nanoId: "e7e8f9",
        nombre: "Carlos",
        apellido: "Ruiz",
        promedio: 2.8,
        asistencia: 45,
        desempeno: "bajo",
        estado: "en-riesgo",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-18T09:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_4",
        nanoId: "e1b2c3",
        nombre: "Valentina",
        apellido: "García",
        promedio: 4.8,
        asistencia: 98,
        desempeno: "superior",
        estado: "al-dia",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-29T16:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_5",
        nanoId: "e4d5e6",
        nombre: "Santiago",
        apellido: "Martínez",
        promedio: 3.5,
        asistencia: 85,
        desempeno: "basico",
        estado: "al-dia",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-27T11:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
    {
        id: "est_6",
        nanoId: "e7f8g9",
        nombre: "Isabella",
        apellido: "Torres",
        promedio: 2.5,
        asistencia: 60,
        desempeno: "bajo",
        estado: "en-riesgo",
        claseId: "cls_1",
        creadoEn: "2026-01-15T08:00:00Z",
        modificadoEn: "2026-06-22T08:00:00Z",
        creadoPor: "usr_k7x9m2",
    },
]

export const estudiantesHandlers = [
    http.get("/api/clases/:claseId/estudiantes", async ({ params }) => {
        await delay(400)
        const { claseId } = params
        const items = mockEstudiantes.filter((e) => e.claseId === claseId)
        return HttpResponse.json({ items })
    }),

    http.get("/api/clases/:claseId/estudiantes/:estudianteId", async ({ params }) => {
        await delay(300)
        const { estudianteId } = params
        const estudiante = mockEstudiantes.find((e) => e.nanoId === estudianteId)
        if (!estudiante) return HttpResponse.json({ message: "Estudiante no encontrado" }, { status: 404 })
        return HttpResponse.json(estudiante)
    }),
]