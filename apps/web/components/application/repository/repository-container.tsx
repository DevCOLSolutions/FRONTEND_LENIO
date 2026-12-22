"use client"

import { useParams } from "next/navigation"
import { Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { PageHeader } from "@workspace/ui/components/page-header"
import { RepositoryProvider, useRepository, type Section } from "@/context/context-repository"
import RepositoryToolbar from "./repository-toolbar"
import { RepositoryBreadcrumbs } from "./repository-breadcrumbs"
import { RepositoryFiles } from "./repository-files"
import { RepositoryDetailPanel } from "./repository-detail-panel"
import { RepositoryCreateMenu } from "./repository-create-menu"
import { NotFoundState } from "@/components/application/layouts/not-found-state"
import { RepositoryTrashView } from "./trash/repository-trash-view"
import { FirstTimeHint } from "@/components/application/workspace/first-time-hint"

const SECTION_TEXT: Record<Section, { title: string; description: string }> = {
    mine: {
        title: "Repositorio",
        description: "Guarda, ordena y comparte los archivos de tu espacio de trabajo en carpetas.",
    },
    shared: {
        title: "Compartidos conmigo",
        description: "Archivos y carpetas que otras personas del espacio compartieron contigo.",
    },
    trash: {
        title: "Papelera",
        description: "Lo que eliminaste se conserva 30 días; puedes restaurarlo antes de que se borre.",
    },
}

function RepositoryInner() {
    const {
        selected,
        setSelected,
        section,
        folderPath,
        handleBreadcrumbNavigate,
        handleOpenFolder,
        currentFolderId,
        items,
        isLoading,
        notFound,
        refetch,
        view,
        setView,
        sortBy,
        setSortBy,
        typeFilter,
        setTypeFilter,
        search,
        setSearch,
    } = useRepository()

    const nanoId = useParams<{ nanoId: string }>()?.nanoId
    const text = SECTION_TEXT[section]
    const isTrash = section === "trash"
    const isSharedRoot = section === "shared" && !currentFolderId
    // Solo se muestra la ruta cuando ya entraste a una carpeta.
    const crumbs = folderPath.length > 0 ? [{ id: "", name: text.title }, ...folderPath.map((f) => ({ id: f.id, name: f.name }))] : []

    return (
        <div className="relative flex h-full min-h-0 w-full overflow-hidden bg-background">
            <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <PageHeader
                    title={text.title}
                    description={text.description}
                    actions={
                        !isTrash && !isSharedRoot && (
                            <RepositoryCreateMenu
                                parentId={currentFolderId}
                                trigger={
                                    <Button className="h-10 gap-2 px-4 text-sm">
                                        <Plus className="size-4" />
                                        Nuevo
                                    </Button>
                                }
                            />
                        )
                    }
                />

                {!isTrash && (
                    <FirstTimeHint hint="repository" title="Organiza tus recursos">
                        Crea carpetas por clase o por tema y sube tus archivos. Todo lo que guardes aquí lo encuentras también desde el asistente.
                    </FirstTimeHint>
                )}

                {isTrash ? (
                    <div className="min-h-0 flex-1 overflow-y-auto">
                        <RepositoryTrashView />
                    </div>
                ) : notFound ? (
                    <NotFoundState kind="resource" workspaceId={nanoId} className="flex-1" />
                ) : (
                    <>
                        <RepositoryToolbar
                            search={search}
                            onSearchChange={setSearch}
                            sortBy={sortBy}
                            onSortByChange={setSortBy}
                            typeFilter={typeFilter}
                            onTypeFilterChange={setTypeFilter}
                            view={view}
                            onViewChange={setView}
                            onRefresh={refetch}
                            isLoading={isLoading}
                            showArchived={section === "mine"}
                        />
                        <RepositoryBreadcrumbs crumbs={crumbs} onNavigate={(id) => handleBreadcrumbNavigate(id || null)} />
                        <RepositoryFiles
                            items={items}
                            view={view}
                            isLoading={isLoading}
                            search={search}
                            parentId={currentFolderId}
                            onOpenFolder={handleOpenFolder}
                            onSelect={setSelected}
                            selected={selected}
                            empty={
                                isSharedRoot
                                    ? {
                                          title: "Nadie ha compartido nada contigo",
                                          description: "Cuando alguien comparta un archivo o una carpeta contigo, aparecerá aquí.",
                                          canCreate: false,
                                      }
                                    : undefined
                            }
                        />
                    </>
                )}
            </div>

            <RepositoryDetailPanel className="top-0" selected={selected} onClose={() => setSelected(null)} />
        </div>
    )
}

export default function RepositoryContainer({
    initialFolderId = null,
    initialSection = "mine",
}: {
    initialFolderId?: string | null
    initialSection?: Section
}) {
    return (
        <RepositoryProvider initialFolderId={initialFolderId} initialSection={initialSection}>
            <RepositoryInner />
        </RepositoryProvider>
    )
}
