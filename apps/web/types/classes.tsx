export type NivelEducativo =
    | "preescolar"
    | "primaria"
    | "secundaria"
    | "media"
    | "universitario"
    | "otro"

export type EstadoClase = "activa" | "archivada"
export type DiaSemana =
    | "lunes"
    | "martes"
    | "miercoles"
    | "jueves"
    | "viernes"
    | "sabado"

export interface HorarioClase {
    dia: DiaSemana
    horaInicio: string  // "06:50"
    horaFin: string     // "08:20"
}



export interface Clase {
    // Identidad
    id: string
    nanoId: string
    codigo: string

    // Información básica
    nombre: string
    descripcion?: string
    cantidadEstudiantes?: number

    // Nivel educativo
    nivelEducativo: NivelEducativo
    grado?: string
    area?: string
    año: number
    periodo?: string

    // Estado
    estado: EstadoClase

    // Relaciones
    workspaceId: string

    // Metadata
    creadoEn: string
    modificadoEn: string
    paletteId?: string
    lugar?: string
    iconId: string
    horario?: HorarioClase[]
}