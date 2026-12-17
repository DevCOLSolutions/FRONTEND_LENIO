"use client"

import { Copy, Eye, ListTree, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { formatWeight, structureId, structureSummary, structureUsage, type EvaluationStructureTemplate } from "@/lib/evaluation-structure"

const MAX_CHIPS = 4

export interface EvaluationStructuresListProps {
    templates: EvaluationStructureTemplate[]
    isLoading?: boolean
    isError?: boolean
    onRetry?: () => void
    onAdd: () => void
    onView: (template: EvaluationStructureTemplate) => void
    onEdit: (template: EvaluationStructureTemplate) => void
    onDuplicate: (template: EvaluationStructureTemplate) => void
    onDelete: (template: EvaluationStructureTemplate) => void
    /** Id de la estructura con una acción en curso. */
    busyId?: string | null
}

/** Lista de estructuras de evaluación guardadas: cargando, con error, vacía y con datos. */
export function EvaluationStructuresList({ templates, isLoading, isError, onRetry, onAdd, onView, onEdit, onDuplicate, onDelete, busyId }: EvaluationStructuresListProps) {
    if (isLoading) {
        return (
            <div className="space-y-3" aria-busy="true" aria-label="Cargando estructuras de evaluación">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
            </div>
        )
    }

    if (isError) {
        return <ErrorState className="border-0 bg-transparent p-4 shadow-none" title="No pudimos cargar tus estructuras de evaluación" onRetry={onRetry} />
    }

    if (templates.length === 0) {
        return (
            <EmptyState
                compact
                className="border-0 bg-transparent"
                icon={<ListTree />}
                title="Aún no tienes estructuras guardadas"
                description="Una estructura organiza tus notas: ejes, instrumentos, actividades y sus pesos. Guarda la de una clase y reutilízala en las demás sin armarla otra vez."
                action={
                    <Button size="sm" onClick={onAdd}>
                        Guardar la estructura de una clase
                    </Button>
                }
            />
        )
    }

    return (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {templates.map((template) => {
                const id = structureId(template)
                const busy = busyId === id
                const roots = template.rootNodes ?? []
                return (
                    <li key={id} className="flex items-center gap-4 px-4 py-3">
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <p className="truncate text-sm font-medium text-foreground">{template.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {structureSummary(template)}
                                {template.usedByCount !== undefined && ` · ${structureUsage(template.usedByCount)}`}
                            </p>
                            {roots.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {roots.slice(0, MAX_CHIPS).map((node, i) => (
                                        <Badge key={`${node.name}-${i}`} variant="outline" className="max-w-40 gap-1 font-normal">
                                            <span className="truncate">{node.name}</span>
                                            <span className="text-muted-foreground">{formatWeight(node.weightPercentage)}</span>
                                        </Badge>
                                    ))}
                                    {roots.length > MAX_CHIPS && (
                                        <Badge variant="outline" className="font-normal text-muted-foreground">
                                            +{roots.length - MAX_CHIPS}
                                        </Badge>
                                    )}
                                </div>
                            )}
                        </div>

                        {busy ? (
                            <Spinner className="size-4 text-muted-foreground" />
                        ) : (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon-sm" aria-label={`Acciones de ${template.name}`}>
                                        <MoreHorizontal />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onSelect={() => onView(template)}>
                                        <Eye /> Ver estructura
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onEdit(template)}>
                                        <Pencil /> Editar nombre
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onDuplicate(template)}>
                                        <Copy /> Duplicar
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem variant="destructive" onSelect={() => onDelete(template)}>
                                        <Trash2 /> Eliminar
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
