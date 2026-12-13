"use client"

import React from "react"
import { Clase } from "@/types/classes"
import { RepositoryList } from "@/components/application/repository/repository-list"
import { RepositoryGrid } from "@/components/application/repository/repository-grid"
import { RepositoryDetailPanel } from "@/components/application/repository/repository-detail-panel"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import {
    LayoutGrid,
    List,
    Plus,
    SearchIcon,
    Folder,
    Users,
    Lock,
    ChevronRight,
    HardDrive,
    RefreshCw,
    FolderTree,
    UploadCloud,
} from "lucide-react"
import { ClassFilesProvider, useClassFilesContext, ClassFilesTab } from "@/context/context-class-files"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { ButtonGroup } from "@workspace/ui/components/button-group"
import { RepositoryCreateMenu } from "@/components/application/repository/repository-create-menu"
import RepositoryFilters from "@/components/application/repository/repository-filters"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { RepoIcon } from "@/lib/repositorio-icons"
import { lenioPalette } from "@/lib/palette"
import { useDropUpload } from "@/hooks/repository/use-drop-upload"
import { formatBytes } from "@/lib/bytesFormat"

function ClassFilesInner() {
    const {
        currentFolderId,
        items,
        isLoading,
        refetch,
        view,
        setView,
        folderPath,
        serverBreadcrumbs,
        handleBreadcrumbNavigate,
        handleOpenFolder,
        selected,
        setSelected,
        sortBy,
        setSortBy,
        typeFilter,
        setTypeFilter,
        searchQuery,
        setSearchQuery,
        activeTab,
        setActiveTab,
        rootFolderId,
        sharedFolderId,
        privateFolderId,
        clase,
    } = useClassFilesContext()

    const { data: storageData } = useRepositoryStorage()
    const { isDragOver, isUploading, dragProps } = useDropUpload(currentFolderId)


    const tabs: { id: ClassFilesTab; label: string; icon: React.ElementType; show: boolean }[] = [
        { id: "all", label: "Todos los archivos", icon: Folder, show: true },
        { id: "shared", label: "Compartidos con estudiantes", icon: Users, show: Boolean(sharedFolderId) },
        { id: "private", label: "Solo para mí", icon: Lock, show: Boolean(privateFolderId) },
    ]

    // Las migas solo aportan cuando ya entraste a una carpeta
    const allCrumbs = serverBreadcrumbs.length > 0
        ? serverBreadcrumbs.map((c) => ({ id: c.publicId, name: c.name }))
        : folderPath.map((f) => ({ id: f.id, name: f.name }))

    // La ruta arranca en la carpeta de esta clase: las carpetas superiores
    // (año, otras clases) no se muestran porque pueden ser de otro contexto.
    const rootIdx = allCrumbs.findIndex((c) => c.id === rootFolderId)
    const crumbs = rootIdx >= 0
        ? allCrumbs.slice(rootIdx)
        : allCrumbs.length > 0 || !rootFolderId
            ? allCrumbs
            : [{ id: rootFolderId, name: clase.name || clase.nombre }]

    return (
        <div className="@container relative -m-4 flex h-[calc(100%+2rem)] flex-col gap-4 overflow-hidden p-4 sm:-m-6 sm:h-[calc(100%+3rem)] sm:p-6">
            {/* Una sola barra: secciones, búsqueda, filtros y acciones */}
            <div className="flex shrink-0 flex-wrap items-center gap-3">
                <RepositoryCreateMenu parentId={currentFolderId} align="start" />

                <Select value={activeTab} onValueChange={(v) => setActiveTab(v as ClassFilesTab)}>
                    <SelectTrigger className="w-auto min-w-44" aria-label="Ver archivos de">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {tabs.filter((t) => t.show).map(({ id, label, icon: Icon }) => (
                            <SelectItem key={id} value={id}>
                                <Icon />
                                {label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <InputGroup className="min-w-40 max-w-64 flex-1">
                    <InputGroupInput
                        placeholder="Buscar"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <InputGroupAddon>
                        <SearchIcon className="size-4" />
                    </InputGroupAddon>
                </InputGroup>

                <RepositoryFilters
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    typeFilter={typeFilter}
                    setTypeFilter={setTypeFilter}
                />

                <div className="ml-auto flex items-center gap-2">
                    {storageData && (
                        <span
                            className="hidden items-center gap-1.5 text-sm text-muted-foreground @3xl:inline-flex"
                            title="Espacio usado de tu almacenamiento"
                        >
                            <HardDrive className="size-4" />
                            {formatBytes(storageData.usedBytes)} de {formatBytes(storageData.maxBytes)}
                        </span>
                    )}

                    <Button
                        variant="ghost"
                        className="size-10 p-0 text-muted-foreground"
                        onClick={() => refetch()}
                        title="Actualizar"
                        aria-label="Actualizar archivos"
                    >
                        <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
                    </Button>

                    <ButtonGroup>
                        <Button
                            variant="outline"
                            className={cn("size-10 rounded-r-none p-0", view === "list" && "bg-accent")}
                            onClick={() => setView("list")}
                            title="Ver como lista"
                            aria-label="Ver como lista"
                            aria-pressed={view === "list"}
                        >
                            <List className="size-4" />
                        </Button>
                        <Button
                            variant="outline"
                            className={cn("size-10 rounded-l-none border-l p-0", view === "grid" && "bg-accent")}
                            onClick={() => setView("grid")}
                            title="Ver como cuadrícula"
                            aria-label="Ver como cuadrícula"
                            aria-pressed={view === "grid"}
                        >
                            <LayoutGrid className="size-4" />
                        </Button>
                    </ButtonGroup>

                </div>
            </div>

            {/* Migas: siempre visibles, desde la carpeta de la clase */}
            {crumbs.length > 0 && (
                <nav aria-label="Ruta de carpetas" className="flex shrink-0 items-center gap-1 overflow-x-auto text-sm">
                    {crumbs.map((crumb, idx) => {
                        const isLast = idx === crumbs.length - 1
                        return (
                            <div key={crumb.id || idx} className="flex shrink-0 items-center gap-1">
                                {idx > 0 && <ChevronRight className="size-4 text-muted-foreground/60" />}
                                <Button
                                    variant="ghost"
                                    className={cn(
                                        "h-8 gap-1.5 px-2 text-sm",
                                        isLast ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                                    )}
                                    onClick={() => handleBreadcrumbNavigate(crumb.id)}
                                    aria-current={isLast ? "page" : undefined}
                                >
                                    {idx === 0 && <FolderTree className="size-4" />}
                                    {crumb.name}
                                </Button>
                            </div>
                        )
                    })}
                </nav>
            )}

            {/* Contenedor Principal de Archivos */}
            <div className="relative flex min-h-0 flex-1 flex-col" {...dragProps}>
            <div className="flex-1 min-h-0 overflow-y-auto pt-1 pb-6 pr-1">
                {isLoading ? (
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
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-3 border border-dashed rounded-lg bg-muted/10">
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
                            <h3 className="text-sm font-medium text-foreground">Aquí aún no hay nada</h3>
                            <p className="text-xs text-muted-foreground max-w-sm">
                                {searchQuery
                                    ? `No encontramos nada que coincida con "${searchQuery}".`
                                    : "Crea una carpeta para ordenar tus materiales o arrastra tus archivos aquí para subirlos."}
                            </p>
                        </div>
                        <RepositoryCreateMenu
                            parentId={currentFolderId}
                            align="center"
                            trigger={
                                <Button variant="outline" className="mt-2 h-10 gap-2 text-sm">
                                    <Plus className="size-4" />
                                    Crear
                                </Button>
                            }
                        />
                    </div>
                ) : view === "list" ? (
                    <RepositoryList
                        items={items}
                        sharedFolderId={sharedFolderId}
                        onOpenFolder={handleOpenFolder}
                        onSelect={setSelected}
                        selected={selected}
                    />
                ) : (
                    <RepositoryGrid
                        items={items}
                        sharedFolderId={sharedFolderId}
                        onOpenFolder={handleOpenFolder}
                        onSelect={setSelected}
                        selected={selected}
                    />
                )}
            </div>

            {/* Aviso al arrastrar archivos sobre el área */}
            {(isDragOver || isUploading) && (
                <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary bg-background/90 text-center">
                    <UploadCloud className="size-8 text-primary" />
                    <p className="text-sm font-medium text-foreground">
                        {isUploading ? "Subiendo archivos…" : "Suelta tus archivos para subirlos aquí"}
                    </p>
                </div>
            )}
            </div>

            {/* Panel lateral deslizable de detalles del archivo seleccionado */}
            <RepositoryDetailPanel
                className="top-0"
                protectedFolderId={sharedFolderId}
                selected={selected}
                onClose={() => setSelected(null)}
            />
        </div>
    )
}

export default function ClassDetailRepository({
    clase,
    initialFolderId = null,
}: {
    clase: Clase
    initialFolderId?: string | null
}) {
    return (
        <ClassFilesProvider clase={clase} initialFolderId={initialFolderId}>
            <ClassFilesInner />
        </ClassFilesProvider>
    )
}