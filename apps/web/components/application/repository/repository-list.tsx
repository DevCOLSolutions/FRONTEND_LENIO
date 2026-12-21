import React from "react"
import { displayName } from "@/lib/repository/file-kind"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatBytes } from "@/lib/bytesFormat"
import { formatDate } from "@/lib/dateFormat"
import RepositoryOptionsItem from "./repository-options-item"
import { useIsGalleryFolder } from "@/hooks/repository/use-gallery-folder"
import { RepoNode } from "@/types/RepoNode"
import { useOpenNode } from "@/hooks/repository/use-open-node"

type RepositoryListProps = {
    items: RepoNode[]
    onOpenFolder: (folder: RepoNode) => void
    onSelect: (item: RepoNode | null) => void
    selected: RepoNode | null
    /** Id de la carpeta compartida por defecto de la clase: lleva el distintivo de compartido. */
    sharedFolderId?: string | null
    extraActions?: (item: RepoNode) => React.ReactNode
}

/** Lista de archivos y carpetas, con el mismo estilo de fila que la lista de clases. */
export const RepositoryList = ({ items, onOpenFolder, onSelect, selected, extraActions, sharedFolderId }: RepositoryListProps) => {
    const openItem = useOpenNode(onOpenFolder)
    const isGalleryFolder = useIsGalleryFolder()
    const isSystemFolder = (item: RepoNode) =>
        item.type === "folder" && Boolean(sharedFolderId) && (item.publicId || item.id) === sharedFolderId


    return (
        <ul className="@container divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {items.map((item) => {
                const details = [
                    item.type === "folder"
                        ? item.childrenCount !== undefined
                            ? item.childrenCount === 1 ? "1 elemento" : `${item.childrenCount} elementos`
                            : null
                        : item.size ? formatBytes(item.size) : null,
                    item.owner?.name,
                    item.parentName ? `En ${item.parentName}` : null,
                ].filter(Boolean)

                return (
                    <li
                        key={item.id}
                        onClick={() => openItem(item)}
                        className="flex cursor-pointer items-center gap-4 p-4 transition-colors hover:bg-muted/40"
                    >
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted/50" aria-hidden="true">
                            <RepoIcon
                                type={item.type}
                                paletteId={item.paletteId}
                                color={item.color}
                                file={item}
                                size={32}
                                shared={isSystemFolder(item)}
                            />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-base font-medium text-foreground">{displayName(item)}</span>
                            {details.length > 0 && (
                                <span className="block truncate text-sm text-muted-foreground">{details.join(" · ")}</span>
                            )}
                        </span>
                        <span className="hidden w-20 shrink-0 text-right text-sm text-muted-foreground tabular-nums @lg:inline">
                            {item.type !== "folder" && item.size ? formatBytes(item.size) : "—"}
                        </span>
                        <span className="hidden shrink-0 text-sm text-muted-foreground @2xl:inline">
                            {formatDate(item.modifiedAt)}
                        </span>
                        <div onClick={(e) => e.stopPropagation()} className="flex shrink-0 items-center">
                            {extraActions?.(item)}
                            <RepositoryOptionsItem node={item} onSelect={onSelect} selected={selected} locked={isSystemFolder(item) || isGalleryFolder(item)} />
                        </div>
                    </li>
                )
            })}
        </ul>
    )
}
