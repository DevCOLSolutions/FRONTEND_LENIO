"use client"

import { createContext, useContext, useMemo, useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useRepositoryNodes, useRepositoryBreadcrumbs } from "@/hooks/repository/use-repository-nodes"
import { useSharedWithMe } from "@/hooks/repository/use-sharing"
import { filterAndSortNodes } from "@/lib/repository/filter-nodes"
import { RepoNode } from "@/types/RepoNode"
import { SortBy, TypeFilter } from "@/components/application/repository/repository-filters"
import { RepositoryBreadcrumbDto } from "@/types/repository"
import { isNotFoundError } from "@/lib/api/errors"

export type ViewMode = "list" | "grid"
export type Section = "mine" | "shared" | "trash"

export interface FolderPath {
    id: string
    name: string
    depth?: number
}

interface RepositoryContextValue {
    // navegación
    section: Section
    folderPath: FolderPath[]
    serverBreadcrumbs: RepositoryBreadcrumbDto[]
    currentFolderId: string | null
    setCurrentFolderId: (id: string | null) => void
    handleOpenFolder: (folder: RepoNode) => void
    handleBreadcrumbNavigate: (target: number | string | null) => void
    refetch: () => void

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
    allItems: RepoNode[]
    isLoading: boolean
    /** La carpeta que se pidió por la URL no existe. */
    notFound: boolean

    // selección
    selected: RepoNode | null
    setSelected: (item: RepoNode | null) => void
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null)

export function RepositoryProvider({
    initialFolderId = null,
    initialSection = "mine",
    children,
}: {
    initialFolderId?: string | null
    initialSection?: Section
    children: React.ReactNode
}) {
    const params = useParams<{ nanoId: string; nodeId?: string }>()
    const router = useRouter()
    const nanoId = params?.nanoId
    const activeRouteFolderId = params?.nodeId || initialFolderId || null

    const [selected, setSelected] = useState<RepoNode | null>(null)
    const [view, setView] = useState<ViewMode>("list")
    const [section, setSection] = useState<Section>(initialSection)
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(() => activeRouteFolderId)
    const [sortBy, setSortBy] = useState<SortBy>("name-asc")
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")
    const [search, setSearch] = useState("")

    // Sincronizar con cambios en la ruta (currentFolderId es editable por el usuario)
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync con navegación por URL
        setCurrentFolderId(activeRouteFolderId)
    }, [activeRouteFolderId])

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sección controlada desde el layout padre
        setSection(initialSection)
    }, [initialSection])

    // 1. Obtener la raíz del Repositorio General (currentFolderId = null) o carpeta específica
    // GET /api/v1/repository/nodes (o con ?parentId={folderPublicId})
    // "Compartidos conmigo" en su raíz lista lo que otros compartieron; dentro de una carpeta se navega como siempre.
    const isSharedRoot = section === "shared" && !currentFolderId
    const archivedView = typeFilter === "archived" && section === "mine"
    const nodes = useRepositoryNodes(currentFolderId, !isSharedRoot, archivedView)
    const shared = useSharedWithMe(isSharedRoot)
    const active = isSharedRoot ? shared : nodes
    const allItems = useMemo(() => active.data ?? [], [active.data])
    const isLoading = active.isLoading
    const notFound = Boolean(currentFolderId) && isNotFoundError(active.error)
    const refetch = () => {
        active.refetch()
    }

    // 2. Obtener la ruta jerárquica de navegación (Breadcrumbs)
    // GET /api/v1/repository/nodes/{nodeId}/breadcrumbs
    const { data: serverBreadcrumbs = [] } = useRepositoryBreadcrumbs(currentFolderId)

    // Mapear breadcrumbs a la estructura FolderPath
    const folderPath: FolderPath[] = useMemo(() => {
        if (serverBreadcrumbs && serverBreadcrumbs.length > 0) {
            return serverBreadcrumbs.map((b) => ({
                id: b.publicId,
                name: b.name,
                depth: b.depth,
            }))
        }
        return []
    }, [serverBreadcrumbs])

    const handleOpenFolder = (folder: RepoNode) => {
        const targetId = folder.publicId || folder.id
        if (targetId && nanoId) {
            router.push(`/w/${nanoId}/repository/${targetId}`)
        } else if (targetId) {
            setCurrentFolderId(targetId)
        }
    }

    const handleBreadcrumbNavigate = (target: number | string | null) => {
        if (target === null || target === -1) {
            if (nanoId) {
                router.push(`/w/${nanoId}/repository`)
            } else {
                setCurrentFolderId(null)
            }
            return
        }

        if (typeof target === "number") {
            const item = folderPath[target]
            if (item && nanoId) {
                router.push(`/w/${nanoId}/repository/${item.id}`)
            } else if (item) {
                setCurrentFolderId(item.id)
            } else if (nanoId) {
                router.push(`/w/${nanoId}/repository`)
            } else {
                setCurrentFolderId(null)
            }
            return
        }

        if (typeof target === "string") {
            if (nanoId) {
                router.push(`/w/${nanoId}/repository/${target}`)
            } else {
                setCurrentFolderId(target)
            }
        }
    }

    const items = useMemo(
        () => filterAndSortNodes(allItems, { search, typeFilter, sortBy }),
        [allItems, search, typeFilter, sortBy]
    )

    return (
        <RepositoryContext.Provider
            value={{
                section,
                folderPath,
                serverBreadcrumbs,
                currentFolderId,
                setCurrentFolderId,
                handleOpenFolder,
                handleBreadcrumbNavigate,
                refetch,
                view,
                setView,
                sortBy,
                setSortBy,
                typeFilter,
                setTypeFilter,
                search,
                setSearch,
                items,
                allItems,
                isLoading,
                notFound,
                selected,
                setSelected,
            }}
        >
            {children}
        </RepositoryContext.Provider>
    )
}

export function useRepository() {
    const ctx = useContext(RepositoryContext)
    if (!ctx) throw new Error("useRepository debe usarse dentro de RepositoryProvider")
    return ctx
}