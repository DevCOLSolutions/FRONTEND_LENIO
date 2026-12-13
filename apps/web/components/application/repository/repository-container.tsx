"use client"

import { RepositoryProvider, useRepository, Section } from "@/context/context-repository"
import { RepositoryHeader } from "./repository-header"
import RepositoryToolbar from "./repository-toolbar"
import { RepositoryBreadcrumb } from "./repository-breadcrumbs"
import RepositoryContent from "./repository-content"
import { RepositoryDetailPanel } from "./repository-detail-panel"

function RepositoryInner() {
    const {
        selected,
        setSelected,
        section,
        folderPath,
        handleBreadcrumbNavigate,
        currentFolderId,
    } = useRepository()

    return (
        <div className="relative flex h-full w-full overflow-hidden px-6 py-4">
            <div className="flex-1 min-w-0 min-h-0 flex flex-col h-full overflow-hidden">
                <div className="shrink-0">
                    <RepositoryHeader />
                    <RepositoryToolbar currentFolderId={currentFolderId} />
                    <div className="border-b my-3" />
                    <RepositoryBreadcrumb
                        currentFolderId={currentFolderId}
                        section={section}
                        folderPath={folderPath}
                        handleBreadcrumbNavigate={handleBreadcrumbNavigate}
                    />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1 pb-6">
                    <RepositoryContent />
                </div>
            </div>

            <RepositoryDetailPanel selected={selected} onClose={() => setSelected(null)} />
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