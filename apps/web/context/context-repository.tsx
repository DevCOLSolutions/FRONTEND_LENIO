"use client"

import { createContext, useContext, useMemo, useState } from "react"
import { useRepositoryQuery } from "@/hooks/repository/use-repository"
import { normalizeText } from "@/lib/normalizeText"
import { RepoNode } from "@/types/RepoNode"
import { SortBy, TypeFilter } from "@/components/application/repository/repository-filters"

export type ViewMode = "list" | "grid"
export type Section = "mine" | "shared" | "favorites" | "recent" | "trash"

export interface FolderPath {
    id: string
    name: string
}

interface RepositoryContextValue {
    // navegación
    section: Section
    folderPath: FolderPath[]
    currentFolderId: string | null
    handleSectionChange: (section: Section) => void
    handleOpenFolder: (folder: RepoNode) => void
    handleBreadcrumbNavigate: (index: number) => void

    // vista y filtros
    view: ViewMode
    setView: (view: ViewMode) => void
    sortBy: SortBy
    setSortBy: (sort: SortBy) => void
    typeFilter: TypeFilter
    setTypeFilter: (filter: TypeFilter) => void
    search: string
    setSearch: (search: string) => void

    // datos
    items: RepoNode[]
    isLoading: boolean

    // selección
    selected: RepoNode | null
    setSelected: (item: RepoNode | null) => void
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null)

export function RepositoryProvider({ children }: { children: React.ReactNode }) {
    const [selected, setSelected] = useState<RepoNode | null>(null)
    const [view, setView] = useState<ViewMode>("list")
    const [section, setSection] = useState<Section>("mine")
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
    const [sortBy, setSortBy] = useState<SortBy>("name-asc")
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")
    const [search, setSearch] = useState("")
    const [folderPath, setFolderPath] = useState<FolderPath[]>([])

    const { data, isLoading } = useRepositoryQuery(section, currentFolderId)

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

    const items = useMemo(() => {
        let result = data?.items ?? []

        if (typeFilter !== "all") {
            result = result.filter((item) => item.type === typeFilter)
        }

        if (search.trim()) {
            const normalizedSearch = normalizeText(search)
            result = result.filter((item) =>
                normalizeText(item.name).includes(normalizedSearch)
            )
        }

        return [...result].sort((a, b) => {
            switch (sortBy) {
                case "name-asc": return a.name.localeCompare(b.name)
                case "name-desc": return b.name.localeCompare(a.name)
                case "date": return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
                case "size": return (b.size ?? 0) - (a.size ?? 0)
                default: return 0
            }
        })
    }, [data, sortBy, typeFilter, search])

    return (
        <RepositoryContext.Provider value={{
            section, folderPath, currentFolderId,
            handleSectionChange, handleOpenFolder, handleBreadcrumbNavigate,
            view, setView,
            sortBy, setSortBy,
            typeFilter, setTypeFilter,
            search, setSearch,
            items, isLoading,
            selected, setSelected,
        }}>
            {children}
        </RepositoryContext.Provider>
    )
}

export function useRepository() {
    const ctx = useContext(RepositoryContext)
    if (!ctx) throw new Error("useRepository debe usarse dentro de RepositoryProvider")
    return ctx
}