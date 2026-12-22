"use client"

import { BarChart3, CalendarClock, EllipsisIcon, Paperclip } from "lucide-react"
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
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { cn } from "@workspace/ui/lib/utils"
import { formatDateShort } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { EstadoTarea, Tarea, TipoEntrega } from "@/types/homeworks"
import type { Estudiante } from "@/types/student"
import { studentIdOf } from "./homework-student-picker"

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
    draft: "bg-muted text-muted-foreground",
    scheduled: "bg-info-subtle text-info",
    published: "bg-success-subtle text-success",
    closed: "bg-warning-subtle text-warning",
    archived: "bg-muted text-muted-foreground",
}

/** Caras que caben antes de resumir el resto en «+N» */
const MAX_AVATARS = 3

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
    /** Estudiantes de la clase, para mostrar a quiénes se asignó */
    estudiantes?: Estudiante[]
}

export function TareaCard({ tarea, actions = [], showEstado = true, preview = false, estudiantes = [] }: TareaCardProps) {
    const color = paletteOf(tarea.paletteId)
    const overdue = tarea.estado === "published" && !!tarea.fechaLimite && new Date(tarea.fechaLimite) < new Date()
    const tint = (percent: number) => `color-mix(in srgb, ${color?.hex} ${percent}%, var(--card))`
    const todos = tarea.asignadaA === "todos"
    const asignados = todos ? estudiantes : estudiantes.filter((e, i) => tarea.estudiantesIds?.includes(studentIdOf(e, i)))
    const total = todos ? tarea.destinatarios || estudiantes.length : (tarea.estudiantesIds?.length ?? 0)
    const faces = asignados.slice(0, MAX_AVATARS)
    // El avance solo tiene sentido si ya está en manos de los estudiantes y entregan algo por aquí
    const conEntregas = !["draft", "scheduled"].includes(tarea.estado) && !["sin-entrega", "cuaderno"].includes(tarea.tipoEntrega) && total > 0 && !preview
    const entregas = Math.min(tarea.entregas ?? 0, total)
    const adjuntos = tarea.adjuntos?.length ?? 0
    const [menuOpen, setMenuOpen] = useState(false)

    return (
        <article className="group/card flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate rounded-full px-2.5 py-0.5 text-xs font-medium text-foreground" style={{ backgroundColor: tint(22) }}>
                    {TIPO_ENTREGA_LABEL[tarea.tipoEntrega]}
                </span>
                {!preview && actions.length > 0 && (
                            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="-my-1 -mr-1 size-7 shrink-0 text-muted-foreground" aria-label={`Opciones de ${tarea.titulo}`}>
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

            <div className="min-w-0 flex-1 space-y-1">
                <h3 className="line-clamp-2 font-heading text-base leading-snug font-medium break-words text-foreground" title={tarea.titulo}>
                    {tarea.titulo || "Sin título"}
                </h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">{tarea.descripcion || "Sin instrucciones"}</p>
            </div>

            {conEntregas && (
                <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Entregas</span>
                        <span className="font-medium text-foreground tabular-nums">{entregas}/{total}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full" style={{ width: `${(entregas / total) * 100}%`, backgroundColor: color?.hex }} />
                    </div>
                </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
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
                {adjuntos > 0 && (
                    <span className="flex items-center gap-1.5">
                        <Paperclip className="size-3.5 shrink-0" />
                        {adjuntos}
                    </span>
                )}
                {tarea.valoracionId && (
                    <span className="flex items-center gap-1.5" title="Se califica en la planilla de valoraciones">
                        <BarChart3 className="size-3.5 shrink-0" />
                        Planilla
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-xs text-muted-foreground">Asignada a</span>
                    {faces.length > 0 && (
                        <div className="flex -space-x-1">
                            {faces.map((e, i) => (
                                <Avatar key={studentIdOf(e, i)} className="size-7 ring-2 ring-card" title={`${e.nombre} ${e.apellido}`}>
                                    <AvatarFallback className="text-[10px] font-medium text-foreground" style={{ backgroundColor: tint(30) }}>
                                        {`${e.nombre?.[0] ?? ""}${e.apellido?.[0] ?? ""}`.toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            ))}
                        </div>
                    )}
                    <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
                        {faces.length === 0 ? `${total} ${total === 1 ? "estudiante" : "estudiantes"}` : total > faces.length ? `+${total - faces.length}` : ""}
                    </span>
                </div>
                {showEstado && <span className={cn("ml-auto shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", ESTADO_STYLE[tarea.estado])}>{ESTADO_LABEL[tarea.estado]}</span>}
            </div>

            {tarea.editadaEn && !preview && (
                <p className="-mt-1 text-xs text-muted-foreground/80">
                    Editada el {formatDateShort(tarea.editadaEn)}
                    {tarea.editadaPor ? ` por ${tarea.editadaPor}` : ""}
                </p>
            )}
        </article>
    )
}
