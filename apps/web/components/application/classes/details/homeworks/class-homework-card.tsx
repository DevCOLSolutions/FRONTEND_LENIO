"use client"

import { BarChart3, CalendarClock, ClipboardList, EllipsisIcon, Paperclip, Users } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useState, type ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { formatDateShort, formatDateTime } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { EstadoTarea, Tarea, TipoEntrega } from "@/types/homeworks"

export const ESTADO_LABEL: Record<EstadoTarea, string> = {
    draft: "Borrador",
    scheduled: "Programada",
    published: "Publicada",
    closed: "Cerrada",
    archived: "Archivada",
}

export const TIPO_ENTREGA_LABEL: Record<TipoEntrega, string> = {
    "sin-entrega": "Sin entrega",
    archivo: "Archivo",
    texto: "Texto",
    "archivo-texto": "Archivo y texto",
    cuaderno: "En el cuaderno",
    otra: "Otra forma",
}

/** Punto de color del estado; el resto de la etiqueta es neutro */
const ESTADO_DOT: Record<EstadoTarea, string> = {
    draft: "bg-muted-foreground/50",
    scheduled: "bg-info",
    published: "bg-success",
    closed: "bg-warning",
    archived: "bg-border",
}

export function paletteOf(id?: string) {
    return lenioPalette.find((c) => c.id === id) ?? lenioPalette[0]
}

export interface TareaCardAction {
    label: string
    onSelect?: () => void
    destructive?: boolean
    /** Si se da, la opción abre un submenú con este contenido (p. ej. un formulario) en lugar de ejecutar algo */
    panel?: (close: () => void) => ReactNode
}

interface TareaCardProps {
    tarea: Tarea
    /** Acciones del menú "⋯"; sin acciones no se muestra el menú */
    actions?: TareaCardAction[]
    /** El estado se muestra solo cuando se sale de lo normal (publicada) */
    showEstado?: boolean
    /** En la vista previa del asistente no hay menú de acciones */
    preview?: boolean
}

export function TareaCard({ tarea, actions = [], showEstado = true, preview = false }: TareaCardProps) {
    const color = paletteOf(tarea.paletteId)
    const overdue = tarea.estado === "published" && !!tarea.fechaLimite && new Date(tarea.fechaLimite) < new Date()
    const assigned = tarea.asignadaA === "todos" ? "Todo el curso" : `${tarea.estudiantesIds?.length ?? 0} estudiantes`
    const adjuntos = tarea.adjuntos?.length ?? 0
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <article className="group/card flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            {/* Cabecera en el color de la tarea, suave para que no compita con el título */}
            <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2" style={{ backgroundColor: `color-mix(in srgb, ${color?.hex} 18%, transparent)` }}>
                <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-card text-foreground">
                        <ClipboardList className="size-4" />
                    </span>
                    <span className="truncate">{TIPO_ENTREGA_LABEL[tarea.tipoEntrega]}</span>
                </span>
                    <div className="flex shrink-0 items-center gap-1">
                        {showEstado && (
                            <span className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                <span className={cn("size-1.5 rounded-full", ESTADO_DOT[tarea.estado])} />
                                {ESTADO_LABEL[tarea.estado]}
                            </span>
                        )}
                        {!preview && actions.length > 0 && (
                            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="-mr-1 size-7 text-muted-foreground" aria-label={`Opciones de ${tarea.titulo}`}>
                                        <EllipsisIcon className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-max">
                                    {actions.map((a) =>
                                        a.panel ? (
                                            <DropdownMenuSub key={a.label}>
                                                <DropdownMenuSubTrigger>{a.label}</DropdownMenuSubTrigger>
                                                <DropdownMenuSubContent>{a.panel(() => setMenuOpen(false))}</DropdownMenuSubContent>
                                            </DropdownMenuSub>
                                        ) : (
                                        <DropdownMenuItem
                                            key={a.label}
                                            onSelect={a.onSelect}
                                            className={a.destructive ? "text-destructive focus:text-destructive" : undefined}
                                        >
                                            {a.label}
                                        </DropdownMenuItem>
                                        )
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
            </div>

            {/* Contenido */}
            <div className="min-w-0 flex-1 space-y-1 px-4 pt-3 pb-3">
                <h3 className="line-clamp-2 text-sm font-medium break-words text-foreground" title={tarea.titulo}>
                    {tarea.titulo || "Sin título"}
                </h3>
                <p className="line-clamp-2 min-h-10 text-xs text-muted-foreground">{tarea.descripcion || "Sin instrucciones"}</p>
                {tarea.editadaEn && !preview && (
                    <p className="pt-1 text-xs text-muted-foreground/80">
                        Editada el {formatDateTime(tarea.editadaEn)}
                        {tarea.editadaPor ? ` por ${tarea.editadaPor}` : ""}
                    </p>
                )}
            </div>

            {/* Datos relevantes */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                <span className={cn("flex min-w-0 items-center gap-1.5", overdue && "text-destructive")}>
                    <CalendarClock className="size-3.5 shrink-0" />
                    <span className="truncate">
                        {tarea.eliminadaEn && tarea.purgaEn
                            ? `Se elimina ${formatDateShort(tarea.purgaEn)}`
                            : tarea.estado === "scheduled" && tarea.scheduledAt
                            ? `Se publica ${formatDateShort(tarea.scheduledAt)}`
                            : tarea.fechaLimite
                                ? `${overdue ? "Venció" : "Entrega"} ${formatDateShort(tarea.fechaLimite)}`
                                : "Sin fecha de entrega"}
                    </span>
                </span>
                <span className="flex min-w-0 items-center gap-1.5">
                    <Users className="size-3.5 shrink-0" />
                    <span className="truncate">{assigned}</span>
                </span>
                {tarea.valoracionId && (
                    <span className="flex items-center gap-1.5" title="Se califica en la planilla de valoraciones">
                        <BarChart3 className="size-3.5 shrink-0" aria-label="En valoraciones" />
                    </span>
                )}
                {adjuntos > 0 && (
                    <span className="ml-auto flex items-center gap-1.5">
                        <Paperclip className="size-3.5 shrink-0" />
                        {adjuntos}
                    </span>
                )}
            </div>
        </article>
    )
}
