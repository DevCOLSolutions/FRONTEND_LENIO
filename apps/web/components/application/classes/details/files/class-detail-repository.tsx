"use client"

import React from "react"
import { Clase } from "@/types/classes"
import { RepositoryDetailPanel } from "@/components/application/repository/repository-detail-panel"
import { RepositoryFiles } from "@/components/application/repository/repository-files"
import { RepositoryBreadcrumbs } from "@/components/application/repository/repository-breadcrumbs"
import RepositoryToolbar from "@/components/application/repository/repository-toolbar"
import { ChevronDown, Folder, Users, Lock, HardDrive } from "lucide-react"
import { ClassFilesProvider, useClassFilesContext, ClassFilesTab } from "@/context/context-class-files"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { RepositoryCreateMenu } from "@/components/application/repository/repository-create-menu"
import { RepositoryUploadButton } from "@/components/application/repository/repository-upload-button"
import { Button } from "@workspace/ui/components/button"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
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

    const tabs: { id: ClassFilesTab; label: string; icon: React.ElementType; show: boolean }[] = [
        { id: "all", label: "Todos los archivos", icon: Folder, show: true },
        { id: "shared", label: "Compartidos con estudiantes", icon: Users, show: Boolean(sharedFolderId) },
        { id: "private", label: "Solo para mí", icon: Lock, show: Boolean(privateFolderId) },
    ]

    // Las migas solo aportan cuando ya entraste a una carpeta
    const allCrumbs =
        serverBreadcrumbs.length > 0
            ? serverBreadcrumbs.map((c) => ({ id: c.publicId, name: c.name }))
            : folderPath.map((f) => ({ id: f.id, name: f.name }))

    // La ruta arranca en la carpeta de esta clase: las carpetas superiores
    // (año, otras clases) no se muestran porque pueden ser de otro contexto.
    const rootIdx = allCrumbs.findIndex((c) => c.id === rootFolderId)
    const crumbs =
        rootIdx >= 0
            ? allCrumbs.slice(rootIdx)
            : allCrumbs.length > 0 || !rootFolderId
              ? allCrumbs
              : [{ id: rootFolderId, name: clase.name || clase.nombre }]

    return (
        <div className="@container relative -m-4 flex h-[calc(100%+2rem)] flex-col gap-4 overflow-hidden p-4 sm:-m-6 sm:h-[calc(100%+3rem)] sm:p-6">
            <RepositoryToolbar
                search={searchQuery}
                onSearchChange={setSearchQuery}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                typeFilter={typeFilter}
                onTypeFilterChange={setTypeFilter}
                view={view}
                onViewChange={setView}
                onRefresh={refetch}
                isLoading={isLoading}
                leading={
                    <>
                        <RepositoryCreateMenu parentId={currentFolderId} align="start" showUpload={false} />
                        <RepositoryUploadButton parentId={currentFolderId} />
                        <Select value={activeTab} onValueChange={(v) => setActiveTab(v as ClassFilesTab)}>
                            <SelectTrigger className="w-auto min-w-44" aria-label="Ver archivos de">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {tabs
                                    .filter((t) => t.show)
                                    .map(({ id, label, icon: Icon }) => (
                                        <SelectItem key={id} value={id}>
                                            <Icon />
                                            {label}
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </>
                }
                trailing={
                    storageData && (
                        <span
                            className="hidden items-center gap-1.5 text-sm text-muted-foreground @3xl:inline-flex"
                            title="Espacio usado de tu almacenamiento"
                        >
                            <HardDrive className="size-4" />
                            {formatBytes(storageData.usedBytes)} de {formatBytes(storageData.maxBytes)}
                        </span>
                    )
                }
            />

            {/* Migas: siempre visibles, desde la carpeta de la clase */}
            <RepositoryBreadcrumbs
                crumbs={crumbs}
                onNavigate={handleBreadcrumbNavigate}
                currentActions={
                    <RepositoryCreateMenu
                        parentId={currentFolderId}
                        align="start"
                        showUpload={false}
                        trigger={
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="text-muted-foreground"
                                aria-label="Opciones de esta carpeta"
                                title="Crear o subir en esta carpeta"
                            >
                                <ChevronDown className="size-4" />
                            </Button>
                        }
                    />
                }
            />

            <RepositoryFiles
                items={items}
                view={view}
                isLoading={isLoading}
                search={searchQuery}
                parentId={currentFolderId}
                sharedFolderId={sharedFolderId}
                onOpenFolder={handleOpenFolder}
                onSelect={setSelected}
                selected={selected}
            />

            {/* Panel lateral deslizable de detalles del archivo seleccionado */}
            <RepositoryDetailPanel className="top-0" protectedFolderId={sharedFolderId} selected={selected} onClose={() => setSelected(null)} />
        </div>
    )
}

export default function ClassDetailRepository({ clase, initialFolderId = null }: { clase: Clase; initialFolderId?: string | null }) {
    return (
        <ClassFilesProvider clase={clase} initialFolderId={initialFolderId}>
            <ClassFilesInner />
        </ClassFilesProvider>
    )
}
