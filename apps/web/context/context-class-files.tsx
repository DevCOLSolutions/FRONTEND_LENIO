"use client"

import { createContext, useContext, useState } from "react"
import { RepoNode } from "@/types/RepoNode"
import { Clase } from "@/types/classes"
import { ViewMode } from "./context-repository"
import { useClassFiles } from "@/hooks/classes/use-clase-details-repository"
import { SortBy, TypeFilter } from "@/components/application/repository/repository-filters"

interface FolderPath {
    id: string
    name: string
}

interface ClassFilesContextValue {
    // datos
    items: RepoNode[]
    isLoading: boolean

    // navegación
    currentFolderId: string | null
    folderPath: FolderPath[]
    handleOpenFolder: (folder: RepoNode) => void
    handleBreadcrumbNavigate: (index: number) => void

    // vista
    view: ViewMode
    setView: (view: ViewMode) => void

    // selección
    selected: RepoNode | null
    setSelected: (item: RepoNode | null) => void

    // clase
    clase: Clase

    //filtros
    sortBy: SortBy
    setSortBy: (sort: SortBy) => void
    typeFilter: TypeFilter
    setTypeFilter: (filter: TypeFilter) => void
}

const ClassFilesContext = createContext<ClassFilesContextValue | null>(null)

export function ClassFilesProvider({
    clase,
    children,
}: {
    clase: Clase
    children: React.ReactNode
}) {
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
    const [folderPath, setFolderPath] = useState<FolderPath[]>([])
    const [view, setView] = useState<ViewMode>("list")
    const [selected, setSelected] = useState<RepoNode | null>(null)

    //filtros
    const [sortBy, setSortBy] = useState<SortBy>("name-asc")
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")

    const { data: items = [], isLoading } = useClassFiles(clase.nanoId, currentFolderId)

    const handleOpenFolder = (folder: RepoNode) => {
        setCurrentFolderId(folder.id)
        setFolderPath((prev) => [...prev, { id: folder.id, name: folder.name }])
    }

    const handleBreadcrumbNavigate = (index: number) => {
        if (index === -1) {
            setCurrentFolderId(null)
            setFolderPath([])
            return
        }
        const newPath = folderPath.slice(0, index + 1)
        const last = newPath[newPath.length - 1]
        if (!last) return
        setFolderPath(newPath)
        setCurrentFolderId(last.id)
    }

    return (
        <ClassFilesContext.Provider value={{
            items,
            isLoading,
            currentFolderId,
            folderPath,
            handleOpenFolder,
            handleBreadcrumbNavigate,
            view,
            setView,
            selected,
            setSelected,
            clase,
            sortBy,
            setSortBy,
            typeFilter,
            setTypeFilter,
        }}>
            {children}
        </ClassFilesContext.Provider>
    )
}

export function useClassFilesContext() {
    const ctx = useContext(ClassFilesContext)
    if (!ctx) throw new Error("useClassFilesContext debe usarse dentro de ClassFilesProvider")
    return ctx
}