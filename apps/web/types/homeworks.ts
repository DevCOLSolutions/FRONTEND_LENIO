export type EstadoTarea = "draft" | "scheduled" | "published" | "closed" | "archived"

export type TipoEntrega = "sin-entrega" | "archivo" | "texto" | "archivo-texto" | "cuaderno" | "otra"

export interface AdjuntoTarea {
    id: string
    nombre: string
    tamano: number
}

/** Plazo extra para todo el curso o para estudiantes específicos */
export interface AmpliacionTarea {
    id: string
    para: "todos" | "especificos"
    estudiantesIds?: string[]
    hasta: string
}

export interface Tarea {
    id: string
    nanoId: string
    titulo: string
    descripcion?: string
    fechaLimite?: string      // dueAt
    fechaPublicacion: string  // publishedAt
    scheduledAt?: string      // solo si estado === "scheduled"
    tipoEntrega: TipoEntrega
    asignadaA: "todos" | "especificos"
    estudiantesIds?: string[]
    valoracionId?: string
    /** Cómo se entrega cuando tipoEntrega es "otra" (lo escribe el profesor) */
    entregaOtra?: string
    /** Color de la tarjeta (id de lenioPalette) */
    paletteId?: string
    creadoPorNombre?: string
    adjuntos?: AdjuntoTarea[]
    permitirTardias?: boolean
    ampliaciones?: AmpliacionTarea[]
    estado: EstadoTarea
    claseId: string
    creadoEn: string
    modificadoEn: string
    creadoPor: string
}