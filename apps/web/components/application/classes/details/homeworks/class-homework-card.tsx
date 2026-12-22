"use client"

import { BarChart3, CalendarClock, ClipboardList, EllipsisIcon, Paperclip, Users } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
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
import { formatDate, formatDateTime } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "../../../workspace/workspace-icons"
import type { Clase } from "@/types/classes"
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

const ESTADO_STYLE: Record<EstadoTarea, string> = {
    draft: "bg-background/90 text-foreground",
    scheduled: "bg-info-subtle text-info",
    published: "bg-success-subtle text-success",
    closed: "bg-warning-subtle text-warning",
    archived: "bg-background/90 text-muted-foreground",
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
    /** Clase a la que pertenece: su ícono y color van en el avatar para distinguir las tareas */
    clase?: Clase
    /** El estado se muestra solo cuando se sale de lo normal (publicada) */
    showEstado?: boolean
    /** En la vista previa del asistente no hay menú de acciones */
    preview?: boolean
}

export function TareaCard({ tarea, actions = [], clase, showEstado = true, preview = false }: TareaCardProps) {
    const claseColor = clase ? (lenioPalette.find((p) => p.id === clase.paletteId || p.hex === clase.colorHex)?.hex ?? clase.colorHex ?? lenioPalette[0]?.hex) : undefined
    const color = paletteOf(tarea.paletteId)
    const overdue = tarea.estado === "published" && !!tarea.fechaLimite && new Date(tarea.fechaLimite) < new Date()
    const initials = (tarea.creadoPorNombre ?? "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    const assigned = tarea.asignadaA === "todos" ? "Todo el curso" : `${tarea.estudiantesIds?.length ?? 0} estudiantes`
    const adjuntos = tarea.adjuntos?.length ?? 0
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <article className="group/card flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            {/* Banner */}
            <div className="relative h-28 shrink-0 overflow-hidden px-3 py-2" style={{ backgroundColor: color?.hex, color: color?.text }}>
                <ClipboardList className="absolute -bottom-3 right-3 size-24 opacity-15" aria-hidden />
                <div className="relative flex items-start justify-between gap-2">
                    <span className="min-w-0 truncate text-xs font-medium opacity-90">{TIPO_ENTREGA_LABEL[tarea.tipoEntrega]}</span>
                    <div className="flex shrink-0 items-center gap-1">
                        {showEstado && (
                            <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-medium", ESTADO_STYLE[tarea.estado])}>{ESTADO_LABEL[tarea.estado]}</span>
                        )}
                        {!preview && actions.length > 0 && (
                            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="-mr-1 size-7 hover:bg-black/10 hover:text-inherit" aria-label={`Opciones de ${tarea.titulo}`}>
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
            </div>

            {/* Imagen de perfil de quien creó la tarea */}
            <div className="relative z-10 -mt-6 flex justify-end px-3">
                {clase ? (
                    <span
                        className="flex size-12 items-center justify-center rounded-full border border-border bg-card ring-4 ring-card"
                        style={{ color: claseColor, backgroundImage: `linear-gradient(color-mix(in srgb, ${claseColor} 14%, transparent), color-mix(in srgb, ${claseColor} 14%, transparent))` }}
                        title={clase.nombre}
                    >
                        <WorkspaceIcon iconId={clase.iconId} size={22} />
                    </span>
                ) : (
                    <Avatar className="size-12 ring-4 ring-card">
                        <AvatarFallback className="bg-muted text-sm font-medium text-foreground">{initials || "?"}</AvatarFallback>
                    </Avatar>
                )}
            </div>

            {/* Contenido */}
            <div className="-mt-6 min-w-0 flex-1 space-y-1 px-4 pt-4 pb-4 pr-16">
                <h3 className="truncate text-sm font-medium text-foreground" title={tarea.titulo}>
                    {tarea.titulo || "Sin título"}
                </h3>
                <p className="line-clamp-2 min-h-10 text-xs text-muted-foreground">{tarea.descripcion || "Sin instrucciones"}</p>
                {tarea.editadaEn && !preview && (
                    <p className="text-xs text-muted-foreground">
                        Editada el {formatDateTime(tarea.editadaEn)}
                        {tarea.editadaPor ? ` por ${tarea.editadaPor}` : ""}
                    </p>
                )}
            </div>

            {/* Datos relevantes */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                <span className={cn("flex min-w-0 items-center gap-1.5", overdue && "text-destructive")}>
                    <CalendarClock className="size-3.5 shrink-0" />
                    <span className="truncate">
                        {tarea.eliminadaEn && tarea.purgaEn
                            ? `Se elimina ${formatDate(tarea.purgaEn)}`
                            : tarea.estado === "scheduled" && tarea.scheduledAt
                            ? `Se publica ${formatDateTime(tarea.scheduledAt)}`
                            : tarea.fechaLimite
                                ? `${overdue ? "Venció" : "Entrega"} ${formatDate(tarea.fechaLimite)}`
                                : "Sin fecha de entrega"}
                    </span>
                </span>
                <span className="flex min-w-0 items-center gap-1.5">
                    <Users className="size-3.5 shrink-0" />
                    <span className="truncate">{assigned}</span>
                </span>
                {tarea.valoracionId && (
                    <span className="flex items-center gap-1.5" title="Se califica en la planilla de valoraciones">
                        <BarChart3 className="size-3.5 shrink-0" />
                        En valoraciones
                    </span>
                )}
                {adjuntos > 0 && (
                    <span className="flex items-center gap-1.5">
                        <Paperclip className="size-3.5 shrink-0" />
                        {adjuntos}
                    </span>
                )}
            </div>
        </article>
    )
}
