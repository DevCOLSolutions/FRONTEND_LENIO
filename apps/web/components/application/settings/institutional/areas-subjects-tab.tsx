"use client"

import React, { useState, useMemo } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
    Layers,
    BookOpen,
    Plus,
    Search,
    Pencil,
    Trash2,
    Loader2,
    MoreHorizontal,
    Sparkles,
    Check,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    useCurriculum,
    useBulkCreateAreas,
    useUpdateArea,
    useDeleteArea,
    MANDATORY_COLOMBIAN_AREAS,
} from "@/hooks/curriculum/use-curriculum"
import { AreaItem } from "@/types/curriculum"
import { AreaCreateDialog } from "./area-create-dialog"
import { AreaEditDialog } from "./area-edit-dialog"

export function AreasSubjectsTab() {
    const { nanoId } = useParams<{ nanoId: string }>()
    // Consulta reactiva de áreas del currículo institucional
    const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum()
    const bulkCreateAreasMutation = useBulkCreateAreas()
    const updateAreaMutation = useUpdateArea()
    const deleteAreaMutation = useDeleteArea()

    // Búsqueda y filtrado
    const [searchQuery, setSearchQuery] = useState("")

    // Modales de gestión
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [areaToEdit, setAreaToEdit] = useState<AreaItem | null>(null)
    const [areaToDelete, setAreaToDelete] = useState<AreaItem | null>(null)
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)

    // Lista de áreas ordenadas
    const areas = useMemo(() => {
        const list = curriculum?.areas || []
        return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    }, [curriculum?.areas])

    // Filtrar áreas según búsqueda
    const filteredAreas = useMemo(() => {
        if (!searchQuery.trim()) return areas
        const q = searchQuery.toLowerCase().trim()
        return areas.filter(
            (a) =>
                a.name.toLowerCase().includes(q) ||
                (a.code && a.code.toLowerCase().includes(q)) ||
                (a.description && a.description.toLowerCase().includes(q))
        )
    }, [areas, searchQuery])

    // Conjunto de nombres de áreas existentes en minúsculas para cotejar plantilla
    const existingAreaNames = useMemo(() => {
        return new Set(areas.map((a) => a.name.toLowerCase().trim()))
    }, [areas])

    // Guardar edición de área
    const handleSaveEditArea = (updated: {
        code: string
        name: string
        description?: string
        isRequired: boolean
    }) => {
        if (!areaToEdit) return
        updateAreaMutation.mutate({
            areaId: areaToEdit.id,
            payload: {
                name: updated.name,
                code: updated.code,
                description: updated.description || null,
                isRequired: updated.isRequired,
            },
        })
    }

    // Confirmar eliminación de área
    const handleConfirmDeleteArea = () => {
        if (!areaToDelete) return
        deleteAreaMutation.mutate(areaToDelete.id, {
            onSettled: () => setAreaToDelete(null),
        })
    }

    // Aplicar plantilla de áreas obligatorias de la Ley 115
    const handleApplyMandatoryAreas = () => {
        const missingAreas = MANDATORY_COLOMBIAN_AREAS.filter(
            (tmpl) => !existingAreaNames.has(tmpl.name.toLowerCase().trim())
        )
        if (missingAreas.length === 0) {
            setIsTemplateModalOpen(false)
            return
        }
        bulkCreateAreasMutation.mutate(missingAreas, {
            onSuccess: () => setIsTemplateModalOpen(false),
        })
    }

    return (
        <div className="space-y-6">
            {/* Puente informativo hacia Asignaturas por Año Escolar */}
            {nanoId && (
                <div className="rounded-lg border border-border bg-muted/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                        <div className="size-8 rounded-lg border border-border bg-background flex items-center justify-center shrink-0 text-muted-foreground">
                            <BookOpen className="size-4" />
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">
                                Catálogo institucional de áreas curriculares
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Las asignaturas específicas de cada grado e intensidad horaria pueden variar según el año lectivo y se configuran en Operación Académica.
                            </p>
                        </div>
                    </div>
                    <Button variant="outline" size="sm" asChild className="shrink-0">
                        <Link href={`/w/${nanoId}/academic/subjects`}>
                            Ir a Asignaturas por año
                        </Link>
                    </Button>
                </div>
            )}

            {/* Barra de filtros, búsqueda y acciones */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 items-center w-full sm:w-auto flex-1">
                    <div className="relative w-64 max-w-full">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar por área o código..."
                            className="pl-8 pr-2 bg-background"
                        />
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                    <Button
                        variant="secondary"
                        onClick={() => setIsTemplateModalOpen(true)}
                        className=""
                    >
                        Plantillas oficiales
                    </Button>

                    <Button onClick={() => setIsCreateModalOpen(true)} className="">
                        <Plus className="h-3.5 w-3.5" />
                        Nueva área
                    </Button>
                </div>
            </div>

            {/* Contenido principal */}
            {isLoadingCurriculum ? (
                <div className="border rounded-lg p-4 space-y-3">
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                    <Skeleton className="h-8 w-full rounded" />
                </div>
            ) : areas.length === 0 ? (
                /* Estado vacío global: sin áreas configuradas */
                <div className="border rounded-lg p-10 text-center bg-card/30 flex flex-col items-center justify-center space-y-4 max-w-lg mx-auto my-8">
                    <div className="size-10 rounded-lg border border-border text-muted-foreground flex items-center justify-center mx-auto bg-muted/20">
                        <Layers className="size-5" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-sm font-semibold text-foreground">
                            Comienza configurando tus áreas académicas
                        </h4>
                        <p className="text-xs text-muted-foreground max-w-sm">
                            Las áreas del conocimiento organizan el plan de estudios general de la institución.
                        </p>
                    </div>
                    <div className="flex flex-col items-center gap-2 pt-2">
                        <Button
                            onClick={() => handleApplyMandatoryAreas()}
                            disabled={bulkCreateAreasMutation.isPending}
                            className=""
                        >
                            {bulkCreateAreasMutation.isPending ? (
                                <Loader2 className="size-3.5 animate-spin mr-1.5" />
                            ) : null}
                            <span>Agregar áreas obligatorias</span>
                        </Button>
                        <p className="text-[11px] text-muted-foreground text-center">
                            Según el Art. 23 de la Ley General de Educación de 1994 (Ley 115).
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateModalOpen(true)}
                            className="mt-1"
                        >
                            <Plus className="size-3.5 mr-1.5" />
                            <span>Añadir área manualmente</span>
                        </Button>
                    </div>
                </div>
            ) : filteredAreas.length === 0 ? (
                /* Estado vacío de búsqueda */
                <div className="border rounded-lg p-8 text-center bg-card/30 flex flex-col items-center justify-center space-y-2">
                    <p className="text-xs text-muted-foreground">
                        No se encontraron áreas académicas que coincidan con &quot;{searchQuery}&quot;.
                    </p>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSearchQuery("")}
                        className="text-xs h-7"
                    >
                        Limpiar búsqueda
                    </Button>
                </div>
            ) : (
                /* Tabla organizada de áreas académicas */
                <div className="border rounded-lg overflow-hidden text-xs">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/20 hover:bg-muted/20 border-b border-border">
                                <TableHead className="w-28 text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Código
                                </TableHead>
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Área académica
                                </TableHead>
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Descripción
                                </TableHead>
                                <TableHead className="w-24 text-right text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3 pr-4">
                                    Opciones
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAreas.map((area) => (
                                <TableRow
                                    key={area.id}
                                    className="hover:bg-muted/30 transition-colors border-b border-border/40 last:border-0"
                                >
                                    <TableCell>
                                        {area.code ? (
                                            <Badge
                                                variant="outline"
                                                className="text-[11px] font-mono px-1.5 py-0 rounded"
                                            >
                                                {area.code}
                                            </Badge>
                                        ) : (
                                            <span className="text-xs text-muted-foreground font-mono">—</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-xs font-medium text-foreground">
                                        {area.name}
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground max-w-md truncate">
                                        {area.description || "—"}
                                    </TableCell>
                                    <TableCell className="text-right py-3 pr-4">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="size-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                                                >
                                                    <MoreHorizontal className="size-4" />
                                                    <span className="sr-only">Opciones de área</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() => setAreaToEdit(area)}
                                                    className="text-xs gap-2 cursor-pointer"
                                                >
                                                    <Pencil className="size-3.5 text-muted-foreground" />
                                                    <span>Editar</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => setAreaToDelete(area)}
                                                    className="text-xs gap-2 text-destructive focus:text-destructive cursor-pointer"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    <span>Eliminar</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {/* Modal: Crear Área Manualmente */}
            <AreaCreateDialog
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                existingAreas={areas}
            />

            {/* Modal: Editar Área */}
            <AreaEditDialog
                open={Boolean(areaToEdit)}
                onOpenChange={(open) => !open && setAreaToEdit(null)}
                area={areaToEdit}
                onSave={handleSaveEditArea}
            />

            {/* Modal: Confirmación de Eliminación */}
            <Dialog open={Boolean(areaToDelete)} onOpenChange={(open) => !open && setAreaToDelete(null)}>
                <DialogContent className="sm:max-w-md rounded-lg">
                    <DialogHeader>
                        <DialogTitle className="text-base font-semibold">
                            Eliminar área académica
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground">
                            ¿Estás seguro de que deseas eliminar el área &quot;{areaToDelete?.name}&quot;?
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-2">
                        <div className="rounded-md bg-muted/40 p-3 border border-border/60 text-xs text-muted-foreground">
                            <p>
                                El área se eliminará de la estructura curricular de la institución.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setAreaToDelete(null)}
                            className="h-8 text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={handleConfirmDeleteArea}
                            disabled={deleteAreaMutation.isPending}
                            className="h-8 text-xs font-medium cursor-pointer"
                        >
                            {deleteAreaMutation.isPending ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                    Eliminando...
                                </>
                            ) : (
                                "Confirmar eliminación"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal: Plantillas Oficiales Colombianas (Ley 115 de 1994) */}
            <Dialog open={isTemplateModalOpen} onOpenChange={setIsTemplateModalOpen}>
                <DialogContent className="sm:min-w-lg rounded-lg">
                    <DialogHeader>
                        <DialogTitle className="">
                            Plantilla oficial de áreas obligatorias
                        </DialogTitle>
                        <DialogDescription className="">
                            Áreas fundamentales y obligatorias según el Artículo 23 de la Ley General de Educación de Colombia (Ley 115 de 1994).
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-2 space-y-3">
                        <div className="border border-border rounded-lg p-3 bg-muted/10 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-foreground">
                                    Áreas incluidas en la Ley 115:
                                </span>
                                <span className="text-[11px] text-muted-foreground">
                                    {MANDATORY_COLOMBIAN_AREAS.length} áreas fundamentales
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                                {MANDATORY_COLOMBIAN_AREAS.map((item) => {
                                    const alreadyExists = existingAreaNames.has(item.name.toLowerCase().trim())
                                    return (
                                        <div
                                            key={item.name}
                                            className={cn(
                                                "flex items-center justify-between p-2 rounded-md border text-xs",
                                                alreadyExists
                                                    ? "bg-muted/40 border-border/40 text-muted-foreground"
                                                    : "bg-card border-border text-foreground font-medium"
                                            )}
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                                                    {item.order}
                                                </span>
                                                <span className="truncate">{item.name}</span>
                                                {item.code && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px] px-1 py-0 shrink-0"
                                                    >
                                                        {item.code}
                                                    </Badge>
                                                )}
                                            </div>

                                            {alreadyExists && (
                                                <span className="text-[10px] text-muted-foreground flex items-center gap-1 shrink-0 ml-2">
                                                    <Check className="h-3 w-3 text-emerald-600" />
                                                    Existente
                                                </span>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsTemplateModalOpen(false)}
                            className="cursor-pointer"
                        >
                            Cerrar
                        </Button>
                        <Button
                            onClick={handleApplyMandatoryAreas}
                            disabled={
                                bulkCreateAreasMutation.isPending ||
                                MANDATORY_COLOMBIAN_AREAS.every((a) =>
                                    existingAreaNames.has(a.name.toLowerCase().trim())
                                )
                            }
                            className="cursor-pointer"
                        >
                            {bulkCreateAreasMutation.isPending ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                    Cargando...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="h-3.5 w-3.5 text-amber-500 mr-1.5" />
                                    Cargar áreas obligatorias
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
