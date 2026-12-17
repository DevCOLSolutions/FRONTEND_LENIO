"use client"

import { ClipboardList, Copy, MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { formatScore, levelWeights } from "@/lib/ai/grading-card"
import { scaleKindLabel, usageLabel } from "@/lib/grading-template"
import type { GradingTemplateDto } from "@/types/gradebook"

export interface GradingSystemsListProps {
    templates: GradingTemplateDto[]
    isLoading?: boolean
    isError?: boolean
    onRetry?: () => void
    onAdd: () => void
    onEdit: (template: GradingTemplateDto) => void
    onDuplicate: (template: GradingTemplateDto) => void
    onSetDefault: (template: GradingTemplateDto) => void
    onDelete: (template: GradingTemplateDto) => void
    /** Id de la plantilla con una acción en curso. */
    busyId?: string | null
}

export const templateKey = (t: GradingTemplateDto) => t.publicId ?? t.id

/** Lista de escalas de valoración del espacio con sus estados: cargando, con error, vacía y con datos. */
export function GradingSystemsList({ templates, isLoading, isError, onRetry, onAdd, onEdit, onDuplicate, onSetDefault, onDelete, busyId }: GradingSystemsListProps) {
    if (isLoading) {
        return (
            <div className="space-y-3" aria-busy="true" aria-label="Cargando escalas de valoración">
                <Skeleton className="h-16 rounded-lg" />
                <Skeleton className="h-16 rounded-lg" />
            </div>
        )
    }

    if (isError) {
        return <ErrorState className="border-0 bg-transparent p-4 shadow-none" title="No pudimos cargar tus escalas de valoración" onRetry={onRetry} />
    }

    if (templates.length === 0) {
        return (
            <EmptyState
                compact
                className="border-0 bg-transparent"
                icon={<ClipboardList />}
                title="Aún no tienes una escala de valoración"
                description="Define cómo calificas: la escala, desde dónde se aprueba y los niveles de desempeño. Cada clase que crees parte de una."
                action={
                    <Button size="sm" onClick={onAdd}>
                        Agregar escala de valoración
                    </Button>
                }
            />
        )
    }

    return (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {templates.map((template) => {
                const id = templateKey(template)
                const busy = busyId === id
                const decimals = template.decimalPlaces
                const levels = template.performanceLevels ?? []
                const weights = levelWeights(
                    levels.map((l) => ({ min: l.minScore, max: l.maxScore })),
                    decimals
                )
                return (
                    <li key={id} className="flex items-center gap-4 px-4 py-3">
                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate text-sm font-medium text-foreground">{template.name}</p>
                                {template.isDefault && <Badge variant="secondary">Predeterminada</Badge>}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {scaleKindLabel(template.scaleType ?? template.gradingScaleType)} · {formatScore(template.minGrade, decimals)} a {formatScore(template.maxGrade, decimals)} · aprueba con {formatScore(template.passingGrade, decimals)}
                                {template.usedByClassesCount !== undefined && ` · ${usageLabel(template.usedByClassesCount)}`}
                            </p>
                            {levels.length > 0 && (
                                <div className="flex h-1.5 max-w-xs gap-0.5 overflow-hidden rounded-full" role="img" aria-label={levels.map((l) => l.name).join(", ")}>
                                    {levels.map((level, i) => (
                                        <span key={`${level.name}-${i}`} className="h-full" style={{ flexGrow: weights[i], flexBasis: 0, backgroundColor: level.colorHex }} />
                                    ))}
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
                                    <DropdownMenuItem onSelect={() => onEdit(template)}>
                                        <Pencil /> Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => onDuplicate(template)}>
                                        <Copy /> Duplicar
                                    </DropdownMenuItem>
                                    {!template.isDefault && (
                                        <DropdownMenuItem onSelect={() => onSetDefault(template)}>
                                            <Star /> Marcar como predeterminada
                                        </DropdownMenuItem>
                                    )}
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
