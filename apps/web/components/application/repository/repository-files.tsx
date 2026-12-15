"use client"

import { Plus, UploadCloud } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { RepoIcon } from "@/lib/repositorio-icons"
import { lenioPalette } from "@/lib/palette"
import { useDropUpload } from "@/hooks/repository/use-drop-upload"
import type { ViewMode } from "@/context/context-repository"
import type { RepoNode } from "@/types/RepoNode"
import { RepositoryList } from "./repository-list"
import { RepositoryGrid } from "./repository-grid"
import { RepositoryCreateMenu } from "./repository-create-menu"

interface RepositoryFilesProps {
    items: RepoNode[]
    view: ViewMode
    isLoading: boolean
    search: string
    /** Carpeta que se está viendo: a ella van los archivos soltados y lo que se cree. */
    parentId: string | null
    onOpenFolder: (folder: RepoNode) => void
    onSelect: (item: RepoNode | null) => void
    selected: RepoNode | null
    /** Id de la carpeta compartida por defecto de la clase: lleva el distintivo de compartido. */
    sharedFolderId?: string | null
    /** Textos del estado vacío; sin ellos, los de una carpeta normal. */
    empty?: { title: string; description: string; canCreate?: boolean }
}

/** Carga, estado vacío y lista o cuadrícula de archivos, con subida al arrastrar. La misma en el repositorio y en las clases. */
export function RepositoryFiles({
    items,
    view,
    isLoading,
    search,
    parentId,
    onOpenFolder,
    onSelect,
    selected,
    sharedFolderId,
    empty,
}: RepositoryFilesProps) {
    const { isDragOver, isUploading, dragProps } = useDropUpload(parentId)

    return (
        <div className="relative flex min-h-0 flex-1 flex-col" {...dragProps}>
            <div className="min-h-0 flex-1 overflow-y-auto pt-1 pr-1 pb-6">
                {isLoading ? (
                    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-4">
                                <Skeleton className="size-12 shrink-0 rounded-lg" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-1/3" />
                                    <Skeleton className="h-3 w-1/4" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center space-y-3 rounded-lg border border-dashed bg-muted/10 py-20 text-center">
                        <span className="relative inline-flex" aria-hidden="true">
                            <RepoIcon type="folder" paletteId={lenioPalette[0]?.id} size={80} />
                            {/* Sobre la esquina inferior derecha de la carpeta (el SVG tiene margen interno) */}
                            <span
                                className="absolute flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background"
                                style={{ right: "6%", bottom: "10%" }}
                            >
                                <Plus className="size-4" />
                            </span>
                        </span>
                        <div className="space-y-1">
                            <h3 className="text-sm font-medium text-foreground">{empty?.title ?? "Aquí aún no hay nada"}</h3>
                            <p className="max-w-sm text-xs text-muted-foreground">
                                {search
                                    ? `No encontramos nada que coincida con "${search}".`
                                    : (empty?.description ?? "Crea una carpeta para ordenar tus materiales o arrastra tus archivos aquí para subirlos.")}
                            </p>
                        </div>
                        {empty?.canCreate !== false && (
                        <RepositoryCreateMenu
                            parentId={parentId}
                            align="center"
                            trigger={
                                <Button variant="outline" className="mt-2 h-10 gap-2 px-4 text-sm">
                                    <Plus className="size-4" />
                                    Crear
                                </Button>
                            }
                        />
                        )}
                    </div>
                ) : view === "list" ? (
                    <RepositoryList
                        items={items}
                        sharedFolderId={sharedFolderId}
                        onOpenFolder={onOpenFolder}
                        onSelect={onSelect}
                        selected={selected}
                    />
                ) : (
                    <RepositoryGrid
                        items={items}
                        sharedFolderId={sharedFolderId}
                        onOpenFolder={onOpenFolder}
                        onSelect={onSelect}
                        selected={selected}
                    />
                )}
            </div>

            {(isDragOver || isUploading) && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary bg-background/90 text-center">
                    <UploadCloud className="size-8 text-primary" />
                    <p className="text-sm font-medium text-foreground">
                        {isUploading ? "Subiendo archivos…" : "Suelta tus archivos para subirlos aquí"}
                    </p>
                </div>
            )}
        </div>
    )
}
