"use client"

import { createContext, useContext, useState, useMemo, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { RepoNode } from "@/types/RepoNode"
import { Clase } from "@/types/classes"
import { ViewMode } from "./context-repository"
import { useRepositoryNodes, useRepositoryBreadcrumbs } from "@/hooks/repository/use-repository-nodes"
import { SortBy, TypeFilter } from "@/components/application/repository/repository-filters"
import { RepositoryBreadcrumbDto } from "@/types/repository"

export type ClassFilesTab = "all" | "shared" | "private"

export interface FolderPathItem {
    id: string
    name: string
    depth?: number
}

interface ClassFilesContextValue {
    // Datos y estado de carga
    items: RepoNode[]
    allItems: RepoNode[]
    isLoading: boolean
    refetch: () => void

    // Navegación jerárquica
    currentFolderId: string | null
    setCurrentFolderId: (id: string | null) => void
    folderPath: FolderPathItem[]
    serverBreadcrumbs: RepositoryBreadcrumbDto[]
    handleOpenFolder: (folder: RepoNode) => void
    handleBreadcrumbNavigate: (folderId: string | null) => void

    // Pestañas especiales de la clase
    activeTab: ClassFilesTab
    setActiveTab: (tab: ClassFilesTab) => void

    // IDs de carpetas de la clase
    rootFolderId: string | null
    sharedFolderId: string | null
    privateFolderId: string | null

    // Vista (lista / cuadrícula)
    view: ViewMode
    setView: (view: ViewMode) => void

    // Selección
    selected: RepoNode | null
    setSelected: (item: RepoNode | null) => void

    // Clase activa
    clase: Clase

    // Búsqueda y Filtros
    searchQuery: string
    setSearchQuery: (query: string) => void
    sortBy: SortBy
    setSortBy: (sort: SortBy) => void
    typeFilter: TypeFilter
    setTypeFilter: (filter: TypeFilter) => void
}

const ClassFilesContext = createContext<ClassFilesContextValue | null>(null)

export function ClassFilesProvider({
    clase,
    initialFolderId = null,
    children,
}: {
    clase: Clase
    initialFolderId?: string | null
    children: React.ReactNode
}) {
    const params = useParams<{ nanoId: string; claseId: string; nodeId?: string }>()
    const router = useRouter()
    const nanoId = params?.nanoId
    const claseId = params?.claseId || clase.nanoId || clase.id

    const rootFolderId = clase.folderNodePublicId || null
    const sharedFolderId = clase.sharedFolderNodePublicId || null
    const privateFolderId = clase.privateFolderNodePublicId || null

    const activeFolderId = params?.nodeId || initialFolderId || rootFolderId

    const [activeTab, setActiveTabState] = useState<ClassFilesTab>(() => {
        if (activeFolderId && activeFolderId === sharedFolderId) return "shared"
        if (activeFolderId && activeFolderId === privateFolderId) return "private"
        return "all"
    })
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(() => activeFolderId)
    const [view, setView] = useState<ViewMode>("list")
    const [selected, setSelected] = useState<RepoNode | null>(null)
    const [searchQuery, setSearchQuery] = useState<string>("")
    const [sortBy, setSortBy] = useState<SortBy>("name-asc")
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")

    // Sincronizar si cambia la URL o la clase (estado editable, no derivado puro)
    useEffect(() => {
        const nextId = params?.nodeId || initialFolderId || rootFolderId
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync con navegación por URL
        setCurrentFolderId(nextId)
        if (nextId === sharedFolderId) setActiveTabState("shared")
        else if (nextId === privateFolderId) setActiveTabState("private")
        else if (nextId === rootFolderId) setActiveTabState("all")
    }, [params?.nodeId, initialFolderId, rootFolderId, sharedFolderId, privateFolderId])

    // Cambiar pestaña principal de la clase
    const setActiveTab = (tab: ClassFilesTab) => {
        setActiveTabState(tab)
        let targetId = rootFolderId
        if (tab === "shared" && sharedFolderId) {
            targetId = sharedFolderId
        } else if (tab === "private" && privateFolderId) {
            targetId = privateFolderId
        }

        if (targetId && nanoId && claseId) {
            router.push(`/w/${nanoId}/classes/${claseId}/repository/${targetId}`)
        } else {
            setCurrentFolderId(targetId)
        }
    }

    // 2.A: Listar nodos dentro de la carpeta actual
    const {
        data: allItems = [],
        isLoading,
        refetch,
    } = useRepositoryNodes(currentFolderId)

    // 2.C: Obtener breadcrumbs del backend para la carpeta actual
    const { data: serverBreadcrumbs = [] } = useRepositoryBreadcrumbs(currentFolderId)

    // Mapear breadcrumbs para compatibilidad
    const folderPath: FolderPathItem[] = useMemo(() => {
        if (serverBreadcrumbs && serverBreadcrumbs.length > 0) {
            return serverBreadcrumbs.map((b) => ({
                id: b.publicId,
                name: b.name,
                depth: b.depth,
            }))
        }
        return []
    }, [serverBreadcrumbs])

    // Navegar al abrir una carpeta
    const handleOpenFolder = (folder: RepoNode) => {
        const targetId = folder.publicId || folder.id
        if (targetId && nanoId && claseId) {
            router.push(`/w/${nanoId}/classes/${claseId}/repository/${targetId}`)
        } else if (targetId) {
            setCurrentFolderId(targetId)
        }
    }

    // Navegar al pulsar en las migas de pan
    const handleBreadcrumbNavigate = (folderId: string | null) => {
        if (!folderId || folderId === rootFolderId) {
            if (nanoId && claseId) {
                router.push(`/w/${nanoId}/classes/${claseId}/repository`)
            } else {
                setCurrentFolderId(rootFolderId)
            }
            return
        }

        if (nanoId && claseId) {
            router.push(`/w/${nanoId}/classes/${claseId}/repository/${folderId}`)
        } else {
            setCurrentFolderId(folderId)
        }
    }

    // Filtrar y ordenar los elementos
    const items = useMemo(() => {
        let result = [...allItems]

        // Filtro de búsqueda
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim()
            result = result.filter((item) => item.name.toLowerCase().includes(query))
        }

        // Filtro por tipo
        if (typeFilter !== "all") {
            result = result.filter((item) => item.type === typeFilter)
        }

        // Ordenamiento
        result.sort((a, b) => {
            // Carpetas siempre primero
            if (a.type === "folder" && b.type !== "folder") return -1
            if (a.type !== "folder" && b.type === "folder") return 1

            switch (sortBy) {
                case "name-asc":
                    return a.name.localeCompare(b.name)
                case "name-desc":
                    return b.name.localeCompare(a.name)
                case "date":
                    return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
                case "size":
                    return (b.size || 0) - (a.size || 0)
                default:
                    return 0
            }
        })

        return result
    }, [allItems, searchQuery, typeFilter, sortBy])

    return (
        <ClassFilesContext.Provider
            value={{
                items,
                allItems,
                isLoading,
                refetch,
                currentFolderId,
                setCurrentFolderId,
                folderPath,
                serverBreadcrumbs,
                handleOpenFolder,
                handleBreadcrumbNavigate,
                activeTab,
                setActiveTab,
                rootFolderId,
                sharedFolderId,
                privateFolderId,
                view,
                setView,
                selected,
                setSelected,
                clase,
                searchQuery,
                setSearchQuery,
                sortBy,
                setSortBy,
                typeFilter,
                setTypeFilter,
            }}
        >
            {children}
        </ClassFilesContext.Provider>
    )
}

export function useClassFilesContext() {
    const ctx = useContext(ClassFilesContext)
    if (!ctx) throw new Error("useClassFilesContext debe usarse dentro de ClassFilesProvider")
    return ctx
}