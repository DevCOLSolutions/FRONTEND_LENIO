"use client"

import { Clase } from "@/types/classes"
import { RepositoryList } from "@/components/application/repository/repository-list"
import { RepositoryGrid } from "@/components/application/repository/repository-grid"
import { RepositoryDetailPanel } from "@/components/application/repository/repository-detail-panel"
import { RepositoryBreadcrumb } from "@/components/application/repository/repository-breadcrumbs"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { LayoutGrid, List, Plus, SearchIcon } from "lucide-react"
import { useModalStore } from "@/store/modal-store"
import { ClassFilesProvider, useClassFilesContext } from "@/context/context-class-files"
import { Separator } from "@workspace/ui/components/separator"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { ButtonGroup } from "@workspace/ui/components/button-group"
import RepositoryFilters from "@/components/application/repository/repository-filters"


function ClassFilesInner({ clase }: { clase: Clase }) {
    const {
        currentFolderId,
        items, isLoading,
        view, setView,
        folderPath, handleBreadcrumbNavigate,
        handleOpenFolder,
        selected, setSelected,
        sortBy, setSortBy,
        typeFilter, setTypeFilter
    } = useClassFilesContext()

    const { open } = useModalStore()
    const isInPrivate = folderPath[0]?.name === "Privado"
    const isInsideFolder = currentFolderId !== null

    return (
        <div className="flex flex-col h-full overflow-hidden relative px-3">
            <div className="">
                <div className="flex items-center  justify-between">
                    <div className="">
                        <h2 className="text-2xl font-medium">Archivos de  {clase?.nombre}</h2>
                        <p className="text-sm text-muted-foreground">Archivos y recursos de la clase — visibles para estudiantes o solo para ti.</p>
                    </div>
                    <div className="flex gap-2">

                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex items-center mt-2  py-4.5  justify-between  shrink-0">
                <div className="flex gap-2 items-center">
                    <InputGroup className="min-w-sm">
                        <InputGroupInput placeholder="Buscar archivos..." />
                        <InputGroupAddon>
                            <SearchIcon />
                        </InputGroupAddon>
                    </InputGroup>
                    <RepositoryFilters
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        typeFilter={typeFilter}
                        setTypeFilter={setTypeFilter}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={() => open("create-folder", { parentId: null })}>
                        <Plus className="size-4" />
                        Nuevo
                    </Button>
                    <div className="flex items-center gap-2">
                        <ButtonGroup>
                            <Button variant={view === "list" ? "outline" : "outline"}
                                className={cn("rounded-r-none", view === "list" && "bg-accent")}
                                onClick={() => (setView("list"))}>
                                <List className="size-4" />
                            </Button>
                            <Button variant={view === "grid" ? "outline" : "outline"}
                                className={cn("rounded-l-none border-l", view === "grid" && "bg-accent")}
                                onClick={() => (setView("grid"))}>
                                <LayoutGrid className="size-4" />
                            </Button>
                        </ButtonGroup>
                    </div>
                </div>

            </div>
            <Separator />
            <div className="flex items-center mt-4 ">
                <RepositoryBreadcrumb
                    currentFolderId={currentFolderId}
                    section="files"
                    folderPath={folderPath}
                    handleBreadcrumbNavigate={handleBreadcrumbNavigate}
                />
            </div>
            {/* Contenido */}
            <div className="flex-1 overflow-y-auto ">
                {view === "list" ? (
                    <RepositoryList
                        items={items}
                        onOpenFolder={handleOpenFolder}
                        onSelect={setSelected}
                        selected={selected}
                        extraActions={isInsideFolder ? (item) => (
                            <Button
                                variant="outline"
                                size="sm"
                                className="text-xs text-muted-foreground"
                                onClick={() => console.log(isInPrivate ? "Compartir:" : "Dejar de compartir:", item.id)}
                            >
                                {isInPrivate ? "Compartir" : "Dejar de compartir"}
                            </Button>
                        ) : undefined}
                    />
                ) : (
                    <RepositoryGrid
                        items={items}
                        onOpenFolder={handleOpenFolder}
                        onSelect={setSelected}
                        selected={selected}
                    />
                )}
            </div>

            {/* Panel de detalles */}
            <RepositoryDetailPanel
                selected={selected}
                onClose={() => setSelected(null)}
            />
        </div>
    )
}

export default function ClassDetailRepository({ clase }: { clase: Clase }) {
    return (
        <ClassFilesProvider clase={clase}>
            <ClassFilesInner clase={clase} />
        </ClassFilesProvider>
    )
}