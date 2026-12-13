"use client"

import React from "react"
import { RepositoryList } from "./repository-list"
import { RepositoryGrid } from "./repository-grid"
import { useRepository } from "@/context/context-repository"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FolderOpen, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useModalStore } from "@/store/modal-store"
import { RepositoryTrashView } from "./trash/repository-trash-view"

const RepositoryContent = () => {
    const {
        view,
        items,
        handleOpenFolder,
        setSelected,
        selected,
        isLoading,
        currentFolderId,
        search,
        section,
    } = useRepository()
    const open = useModalStore((state) => state.open)

    // Si la sección activa es la Papelera, mostrar la vista dedicada de papelera
    if (section === "trash") {
        return <RepositoryTrashView />
    }

    if (isLoading) {
        return (
            <div className="space-y-3 p-2">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border rounded-xl">
                        <div className="flex items-center gap-3">
                            <Skeleton className="size-8 rounded-lg" />
                            <div className="space-y-1">
                                <Skeleton className="h-4 w-48 rounded" />
                                <Skeleton className="h-3 w-28 rounded" />
                            </div>
                        </div>
                        <Skeleton className="h-4 w-20 rounded" />
                    </div>
                ))}
            </div>
        )
    }

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-3 border border-dashed rounded-2xl bg-muted/10 my-4">
                <div className="size-12 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground">
                    <FolderOpen className="size-6" />
                </div>
                <div className="space-y-1">
                    <h3 className="text-sm font-bold text-foreground">Esta carpeta está vacía</h3>
                    <p className="text-xs text-muted-foreground max-w-sm">
                        {search
                            ? `No se encontraron archivos que coincidan con "${search}".`
                            : "Aún no se han subido archivos ni creado subcarpetas en este espacio."}
                    </p>
                </div>
                <Button
                    size="sm"
                    variant="outline"
                    className="text-xs rounded-xl mt-2"
                    onClick={() => open("create-folder", { parentId: currentFolderId })}
                >
                    <Plus className="size-3.5 mr-1" />
                    Crear primera carpeta
                </Button>
            </div>
        )
    }

    if (view === "grid") {
        return (
            <div className="w-full pb-4">
                <RepositoryGrid
                    items={items}
                    onOpenFolder={handleOpenFolder}
                    onSelect={setSelected}
                    selected={selected}
                />
            </div>
        )
    }

    return (
        <div className="w-full pb-4">
            <RepositoryList
                items={items}
                onOpenFolder={handleOpenFolder}
                onSelect={setSelected}
                selected={selected}
            />
        </div>
    )
}

export default RepositoryContent