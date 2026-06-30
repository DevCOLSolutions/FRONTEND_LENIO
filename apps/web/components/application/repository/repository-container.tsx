'use client'
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useMemo, useState } from "react"
import { RepositoryHeader } from "./repository-header"
import RepositoryContent from "./repository-content"
import RepositoryToolbar from "./repository-toolbar"
import { useRepositorio } from "@/hooks/repository/use-repository"
import { SortBy, TypeFilter } from "./repository-filters"
import { normalizeText } from "@/lib/normalizeText"
import { RepoNode } from "@/types/RepoNode"
import { RepositoryBreadcrumb } from "./repository-breadcrumbs"
import { X } from "lucide-react"


export type ViewMode = "list" | "grid"

export type Section =
    | "mine"
    | "shared"
    | "favorites"
    | "recent"
    | "trash"

export default function RepositoryContainer() {
    const [selected, setSelected] = useState<RepoNode | null>(null)
    const [view, setView] = useState<ViewMode>("list")
    const [section, setSection] = useState<Section>("mine")
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)

    const { data, isLoading } = useRepositorio(section, currentFolderId)

    const [sortBy, setSortBy] = useState<SortBy>("name-asc")
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")

    const [search, setSearch] = useState("")
    const [folderPath, setFolderPath] = useState<{ id: string; name: string }[]>([])
    const handleOpenFolder = (folder: RepoNode) => {
        setCurrentFolderId(folder.id)
        setFolderPath((prev) => [...prev, { id: folder.id, name: folder.name }])
    }
    const handleSectionChange = (newSection: Section) => {
        setSection(newSection)
        setCurrentFolderId(null)
        setFolderPath([])
    }

    const handleBreadcrumbNavigate = (index: number) => {
        if (index === -1) {
            setCurrentFolderId(null)
            setFolderPath([])
            return
        }
        const newPath = folderPath.slice(0, index + 1)
        const lastFolder = newPath[newPath.length - 1]
        if (!lastFolder) return

        setFolderPath(newPath)
        setCurrentFolderId(lastFolder.id)
    }

    const sortedAndFilteredItems = useMemo(() => {
        let items = data?.items ?? []

        if (typeFilter !== "all") {
            items = items.filter((item) => item.type === typeFilter)
        }

        if (search.trim()) {
            const normalizedSearch = normalizeText(search)
            items = items.filter((item) =>
                normalizeText(item.name).includes(normalizedSearch)
            )
        }

        return [...items].sort((a, b) => {
            switch (sortBy) {
                case "name-asc":
                    return a.name.localeCompare(b.name)
                case "name-desc":
                    return b.name.localeCompare(a.name)
                case "date":
                    return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
                case "size":
                    return (b.size ?? 0) - (a.size ?? 0)
                default:
                    return 0
            }
        })
    }, [data, sortBy, typeFilter, search])


    return (
        <div className="relative flex h-full overflow-hidden px-6 py-4">
            <div className="flex-1 min-w-0">
                <RepositoryHeader
                    search={search}
                    onSearchChange={setSearch}
                />
                <RepositoryToolbar
                    view={view}
                    activeSection={section}
                    onViewChange={setView}
                    onSectionChange={handleSectionChange}
                    sortBy={sortBy}
                    typeFilter={typeFilter}
                    onSortChange={setSortBy}
                    onTypeFilterChange={setTypeFilter} />
                <div className="border-b my-4" />
                <RepositoryBreadcrumb
                    section={section}
                    path={folderPath}
                    onNavigate={handleBreadcrumbNavigate}
                />
                <RepositoryContent
                    view={view}
                    activeSection={section}
                    items={sortedAndFilteredItems}
                    isLoading={isLoading}
                    onOpenFolder={handleOpenFolder}
                    onSelect={setSelected}
                    selected={selected} />
            </div>

            <div
                className={cn(
                    "border-t absolute right-0 top-32 h-full w-120 bg-background border-l shadow-lg transition-transform duration-300 ease-in-out",
                    selected ? "translate-x-0" : "translate-x-full"
                )}
            >
                <Button variant="ghost" size="icon" onClick={() => setSelected(null)}>
                    <X className="size-4" />
                </Button>
                {selected && (
                    <div className="p-4">
                        <p className="font-medium">{selected.name}</p>
                        <p className="text-sm text-muted-foreground">{selected.type}</p>
                    </div>
                )}
            </div>


        </div>
    )
}

