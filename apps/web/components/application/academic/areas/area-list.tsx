"use client"

import { Ellipsis, Eye, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import type { AreaEvaluation } from "@/types/area-evaluation"
import type { AreaItem } from "@/types/curriculum"
import { AreaIcon } from "./area-icon"

interface AreaListProps {
    areas: AreaItem[]
    /** Cómo evalúan en el año elegido. Vacío mientras carga o si no hay año. */
    evaluations: AreaEvaluation[] | undefined
    canManage: boolean
    onOpen: (area: AreaItem) => void
    onEdit: (area: AreaItem) => void
    onDelete: (area: AreaItem) => void
}

/** Las áreas del colegio, como se ven las clases: toda la fila abre el área y el menú da acceso rápido. */
export function AreaList({ areas, evaluations, canManage, onOpen, onEdit, onDelete }: AreaListProps) {
    return (
        <ul className="@container divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {areas.map((area) => {
                const evaluation = evaluations?.find((e) => e.areaId === area.id)
                return (
                    <li key={area.id} onClick={() => onOpen(area)} className="flex cursor-pointer items-center gap-4 p-5 transition-colors hover:bg-muted/40">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation()
                                onOpen(area)
                            }}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <AreaIcon area={area} />
                            <span className="min-w-0">
                                <span className="line-clamp-2 text-base font-medium text-foreground">{area.name}</span>
                                <span className="line-clamp-2 text-sm text-muted-foreground">{area.description || "Sin descripción"}</span>
                            </span>
                        </button>

                        <div className="hidden shrink-0 items-center gap-x-5 @lg:flex">
                            {evaluation && <span className="text-sm text-muted-foreground">{evaluation.classes === 1 ? "1 clase" : `${evaluation.classes} clases`}</span>}
                            {evaluation && evaluation.criteria.length === 0 && <Badge variant="outline">Sin evaluación</Badge>}
                            {!area.isRequired && <Badge variant="secondary">Optativa</Badge>}
                        </div>

                        {canManage && (
                            <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button type="button" variant="ghost" className="size-10 text-muted-foreground" aria-label={`Más opciones de ${area.name}`} title="Más opciones">
                                            <Ellipsis className="size-5" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onSelect={() => onOpen(area)}>
                                            <Eye className="size-4" />
                                            Ver área
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onSelect={() => onEdit(area)}>
                                            <Pencil className="size-4" />
                                            Editar área
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem variant="destructive" onSelect={() => onDelete(area)}>
                                            <Trash2 className="size-4" />
                                            Eliminar área
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
