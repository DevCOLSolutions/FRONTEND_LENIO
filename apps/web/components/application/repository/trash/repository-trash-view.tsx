"use client"

import React, { useState, useMemo } from "react"
import { useTrashNodes, useRestoreTrashNode } from "@/hooks/repository/use-repository-trash"
import { useModalStore } from "@/store/modal-store"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatBytes } from "@/lib/bytesFormat"
import { formatDate } from "@/lib/dateFormat"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    Trash2,
    RotateCcw,
    Info,
    SearchIcon,
    Flame,
    FolderTree,
    Clock,
    RefreshCw,
    FolderX,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

export function RepositoryTrashView() {
    const { data: trashItems = [], isLoading, refetch } = useTrashNodes()
    const restoreMutation = useRestoreTrashNode()
    const { open } = useModalStore()
    const [searchQuery, setSearchQuery] = useState("")

    // Filtrar elementos según búsqueda
    const filteredItems = useMemo(() => {
        if (!searchQuery.trim()) return trashItems
        const q = searchQuery.toLowerCase().trim()
        return trashItems.filter(
            (item) =>
                item.name.toLowerCase().includes(q) ||
                (item.originalPath && item.originalPath.toLowerCase().includes(q))
        )
    }, [trashItems, searchQuery])

    // Función para renderizar el badge de días restantes
    const renderDaysBadge = (days: number) => {
        if (days <= 1) {
            return (
                <Badge
                    variant="outline"
                    className="bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800 gap-1 text-[11px] font-medium animate-pulse"
                >
                    <Clock className="size-3 text-red-500" />
                    {days === 0 ? "Se eliminará hoy" : "Queda 1 día"}
                </Badge>
            )
        }

        if (days <= 5) {
            return (
                <Badge
                    variant="outline"
                    className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800 gap-1 text-[11px] font-medium"
                >
                    <Clock className="size-3 text-amber-500" />
                    Quedan {days} días
                </Badge>
            )
        }

        return (
            <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 gap-1 text-[11px] font-medium"
            >
                <Clock className="size-3 text-emerald-500" />
                Quedan {days} días
            </Badge>
        )
    }

    return (
        <div className="flex flex-col h-full w-full space-y-4">
            {/* Banner Informativo de 30 Días */}
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 text-xs text-amber-900 dark:text-amber-200 shrink-0 shadow-xs">
                <div className="flex items-center gap-2.5">
                    <div className="size-7 rounded-lg bg-amber-200/60 dark:bg-amber-800/40 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
                        <Info className="size-4" />
                    </div>
                    <span>
                        Los elementos en la papelera se conservan por{" "}
                        <strong className="font-semibold">30 días</strong> y luego se eliminarán
                        permanentemente de forma automática.
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-amber-900 dark:text-amber-300 hover:bg-amber-200/50"
                        onClick={() => refetch()}
                        title="Actualizar papelera"
                    >
                        <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
                    </Button>

                    <Button
                        variant="destructive"
                        className="h-10 gap-2 px-4 text-sm"
                        disabled={trashItems.length === 0}
                        onClick={() => open("empty-trash")}
                    >
                        <Flame className="size-4" />
                        Vaciar papelera
                    </Button>
                </div>
            </div>

            {/* Barra de Filtro / Búsqueda */}
            <div className="flex items-center justify-between gap-3 shrink-0">
                <div className="relative w-full max-w-sm">
                    <InputGroup>
                        <InputGroupInput
                            placeholder="Buscar en la papelera..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <InputGroupAddon align="inline-start">
                            <SearchIcon className="text-muted-foreground size-4" />
                        </InputGroupAddon>
                    </InputGroup>
                </div>

                <div className="text-xs text-muted-foreground">
                    {trashItems.length} {trashItems.length === 1 ? "elemento" : "elementos"} en la papelera
                </div>
            </div>

            {/* Contenido / Tabla */}
            <div className="flex-1 min-h-0 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl bg-background">
                {isLoading ? (
                    <div className="space-y-3 p-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border rounded-xl">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="size-8 rounded-lg" />
                                    <div className="space-y-1">
                                        <Skeleton className="h-4 w-48 rounded" />
                                        <Skeleton className="h-3 w-28 rounded" />
                                    </div>
                                </div>
                                <Skeleton className="h-4 w-24 rounded" />
                            </div>
                        ))}
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
                        <div className="size-16 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground/60 border">
                            <FolderX className="size-8" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-base font-bold text-foreground">La papelera está vacía</h3>
                            <p className="text-xs text-muted-foreground max-w-sm">
                                {searchQuery
                                    ? `No hay elementos que coincidan con "${searchQuery}".`
                                    : "No hay archivos ni carpetas eliminados recientemente en este espacio."}
                            </p>
                        </div>
                    </div>
                ) : (
                    <Table>
                        <TableHeader className="bg-muted/30 sticky top-0 z-10 backdrop-blur-xs">
                            <TableRow>
                                <TableHead className="min-w-[280px]">Nombre</TableHead>
                                <TableHead className="min-w-[180px]">Ubicación original</TableHead>
                                <TableHead className="min-w-[140px]">Fecha de eliminación</TableHead>
                                <TableHead className="min-w-[130px]">Tiempo restante</TableHead>
                                <TableHead className="min-w-[100px]">Tamaño</TableHead>
                                <TableHead className="text-right min-w-[180px]">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredItems.map((item) => {
                                const isFolder = item.type === "Folder" || (item.type as string) === "folder"
                                const mappedType = isFolder ? "folder" : "document"

                                return (
                                    <TableRow key={item.publicId} className="group hover:bg-muted/40">
                                        {/* Nombre e Ícono */}
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                <RepoIcon
                                                    type={mappedType}
                                                    paletteId={item.color || "default"}
                                                    file={{ name: item.name, origin: item.type === "File" ? "upload" : "lenio" }}
                                                    size={26}
                                                />
                                                <span className="truncate max-w-[240px] font-semibold text-sm">
                                                    {item.name}
                                                </span>
                                            </div>
                                        </TableCell>

                                        {/* Ubicación original */}
                                        <TableCell className="text-xs text-muted-foreground">
                                            <div className="flex items-center gap-1.5 truncate max-w-[200px]">
                                                <FolderTree className="size-3.5 shrink-0 opacity-60" />
                                                <span className="truncate">{item.originalPath || "Raíz"}</span>
                                            </div>
                                        </TableCell>

                                        {/* Fecha de eliminación */}
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                            {item.deletedAtUtc ? formatDate(item.deletedAtUtc) : "—"}
                                        </TableCell>

                                        {/* Badge de tiempo restante */}
                                        <TableCell>
                                            {renderDaysBadge(item.daysRemaining ?? 30)}
                                        </TableCell>

                                        {/* Tamaño */}
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                            {isFolder ? "—" : formatBytes(item.sizeInBytes)}
                                        </TableCell>

                                        {/* Acciones por fila */}
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 text-xs rounded-lg gap-1 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 dark:hover:bg-emerald-950/40"
                                                    disabled={restoreMutation.isPending}
                                                    onClick={() => restoreMutation.mutate(item.publicId)}
                                                    title="Restaurar a su carpeta original"
                                                >
                                                    <RotateCcw className="size-3.5 text-emerald-600" />
                                                    Restaurar
                                                </Button>

                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-xs rounded-lg gap-1 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/40"
                                                    onClick={() =>
                                                        open("hard-delete", {
                                                            resourceId: item.publicId,
                                                            resourceName: item.name,
                                                            resourceType: mappedType,
                                                        })
                                                    }
                                                    title="Eliminar de forma permanente"
                                                >
                                                    <Trash2 className="size-3.5" />
                                                    Eliminar
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                )}
            </div>
        </div>
    )
}

export default RepositoryTrashView
