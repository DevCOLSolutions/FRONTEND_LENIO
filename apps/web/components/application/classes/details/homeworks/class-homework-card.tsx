"use client"

import { formatDate } from "@/lib/dateFormat"
import { Button } from "@workspace/ui/components/button"
import { EllipsisIcon, Clock, Users, User } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { EstadoTarea } from "@/types/homeworks";
import { Tarea } from "@/types/homeworks";

const estadoConfig: Record<EstadoTarea, { label: string; className: string }> = {
    draft: { label: "Borrador", className: "bg-muted text-muted-foreground" },
    scheduled: { label: "Programada", className: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
    published: { label: "Publicada", className: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" },
    closed: { label: "Cerrada", className: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
    archived: { label: "Archivada", className: "bg-muted text-muted-foreground" },
}

interface TareaCardProps {
    tarea: Tarea
}

export function TareaCard({ tarea }: TareaCardProps) {
    const estado = estadoConfig[tarea.estado]
    const isExpired = tarea.fechaLimite ? new Date(tarea.fechaLimite) < new Date() : false
    const isPublished = tarea.estado === "published"

    return (
        <div className="group border rounded-xl p-4 bg-background flex flex-col gap-3 hover:border-primary/30 hover:shadow-sm transition-all">

            {/* Header */}
            <div className="flex items-start justify-between gap-2">
                <span className={cn(
                    "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0",
                    estado.className
                )}>
                    {estado.label}
                </span>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <EllipsisIcon className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {tarea.estado === "draft" && (
                            <>
                                <DropdownMenuItem>Editar</DropdownMenuItem>
                                <DropdownMenuItem>Publicar</DropdownMenuItem>
                                <DropdownMenuItem>Programar publicación</DropdownMenuItem>
                            </>
                        )}
                        {tarea.estado === "scheduled" && (
                            <>
                                <DropdownMenuItem>Adelantar publicación</DropdownMenuItem>
                                <DropdownMenuItem>Editar</DropdownMenuItem>
                            </>
                        )}
                        {tarea.estado === "published" && (
                            <>
                                <DropdownMenuItem>Ver entregas</DropdownMenuItem>
                                <DropdownMenuItem>Cerrar entregas</DropdownMenuItem>
                                <DropdownMenuItem>Editar</DropdownMenuItem>
                            </>
                        )}
                        {tarea.estado === "closed" && (
                            <>
                                <DropdownMenuItem>Ver entregas</DropdownMenuItem>
                                <DropdownMenuItem>Archivar</DropdownMenuItem>
                            </>
                        )}
                        {tarea.estado === "archived" && (
                            <DropdownMenuItem>Ver</DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Título */}
            <p className="text-sm font-medium line-clamp-2">{tarea.titulo}</p>

            {/* Descripción */}
            {tarea.descripcion && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                    {tarea.descripcion}
                </p>
            )}

            {/* Footer */}
            <div className="flex flex-col gap-1.5 mt-auto pt-2 border-t">
                {/* Fecha límite */}
                {tarea.fechaLimite && (
                    <div className={cn(
                        "flex items-center gap-1.5 text-xs",
                        isPublished && isExpired ? "text-destructive" : "text-muted-foreground"
                    )}>
                        <Clock className="size-3.5 shrink-0" />
                        {isPublished && isExpired
                            ? `Venció el ${formatDate(tarea.fechaLimite)}`
                            : `Límite: ${formatDate(tarea.fechaLimite)}`
                        }
                    </div>
                )}

                {/* Fecha programada */}
                {tarea.estado === "scheduled" && tarea.scheduledAt && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="size-3.5 shrink-0" />
                        Publica: {formatDate(tarea.scheduledAt)}
                    </div>
                )}

                {/* Asignación */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {tarea.asignadaA === "todos" ? (
                        <>
                            <Users className="size-3.5 shrink-0" />
                            Todos los estudiantes
                        </>
                    ) : (
                        <>
                            <User className="size-3.5 shrink-0" />
                            {tarea.estudiantesIds?.length ?? 0} estudiantes
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}