export type EstadoTarea = "draft" | "scheduled" | "published" | "closed" | "archived"

export type TipoEntrega = "sin-entrega" | "archivo" | "texto" | "archivo-texto"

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
    estado: EstadoTarea
    claseId: string
    creadoEn: string
    modificadoEn: string
    creadoPor: string
}