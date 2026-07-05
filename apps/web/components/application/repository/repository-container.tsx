"use client"
import { RepositoryProvider } from "@/context/context-repository"
import { RepositoryHeader } from "./repository-header"
import RepositoryToolbar from "./repository-toolbar"
import { RepositoryBreadcrumb } from "./repository-breadcrumbs"
import RepositoryContent from "./repository-content"
import { RepositoryDetailPanel } from "./repository-detail-panel"
import { useRepository } from "@/context/context-repository"

function RepositoryInner() {
    const { selected, setSelected, section, folderPath, handleBreadcrumbNavigate, currentFolderId } = useRepository()

    return (
        <div className="relative flex h-full overflow-hidden px-6 py-4">
            <div className="flex-1 min-w-0">
                <RepositoryHeader />
                <RepositoryToolbar currentFolderId={currentFolderId} />
                <div className="border-b my-4" />
                <RepositoryBreadcrumb
                    currentFolderId={currentFolderId}
                    section={section} folderPath={folderPath} handleBreadcrumbNavigate={handleBreadcrumbNavigate} />
                <RepositoryContent />
            </div>

            <RepositoryDetailPanel selected={selected} onClose={() => setSelected(null)} />
        </div>
    )
}

export default function RepositoryContainer() {
    return (
        <RepositoryProvider>
            <RepositoryInner />
        </RepositoryProvider>
    )
}