"use client"
import { RepositoryProvider } from "@/context/context-repository"
import { RepositoryHeader } from "./repository-header"
import RepositoryToolbar from "./repository-toolbar"
import { RepositoryBreadcrumb } from "./repository-breadcrumbs"
import RepositoryContent from "./repository-content"
import { RepositoryDetailPanel } from "./repository-detail-panel"

function RepositoryInner() {

    return (
        <div className="relative flex h-full overflow-hidden px-6 py-4">
            <div className="flex-1 min-w-0">
                <RepositoryHeader />
                <RepositoryToolbar />
                <div className="border-b my-4" />
                <RepositoryBreadcrumb />
                <RepositoryContent />
            </div>

            <RepositoryDetailPanel />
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