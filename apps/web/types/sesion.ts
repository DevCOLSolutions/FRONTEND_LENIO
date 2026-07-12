export type EstadoAsistencia = "presente" | "ausente" | "tarde" | "excusa"

export interface Asistencia {
    estudianteId: string
    nombre: string
    apellido: string
    estado: EstadoAsistencia
}

export interface Sesion {
    id: string
    nanoId: string
    claseId: string
    fecha: string
    horaInicio: string
    horaFin: string
    tomada: boolean
    asistencias: Asistencia[]
}