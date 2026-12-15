import { displayName } from "@/lib/repository/file-kind"
import { RepoIcon } from "@/lib/repositorio-icons"
import { cn } from "@workspace/ui/lib/utils"
import RepositoryOptionsItem from "./repository-options-item"
import { useIsGalleryFolder } from "@/hooks/repository/use-gallery-folder"
import { RepoNode } from "@/types/RepoNode"
import { useOpenNode } from "@/hooks/repository/use-open-node"

type RepositoryGridProps = {
    items: RepoNode[]
    onOpenFolder: (folder: RepoNode) => void
    onSelect: (item: RepoNode | null) => void
    selected: RepoNode | null
    /** Id de la carpeta compartida por defecto de la clase: lleva el distintivo de compartido. */
    sharedFolderId?: string | null
}
export const RepositoryGrid = ({
    items,
    onOpenFolder,
    onSelect,
    selected,
    sharedFolderId
}: RepositoryGridProps) => {
    const openItem = useOpenNode(onOpenFolder)
    const isGalleryFolder = useIsGalleryFolder()
    const isSystemFolder = (item: RepoNode) =>
        item.type === "folder" && Boolean(sharedFolderId) && (item.publicId || item.id) === sharedFolderId

    return (
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {items.map((item) => (
                <div
                    key={item.id}
                    className={cn(
                        "group cursor-pointer rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/40",
                    )}
                    onDoubleClick={() => openItem(item)}
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="shrink-0">
                                <RepoIcon
                                type={item.type}
                                paletteId={item.paletteId}
                                color={item.color}
                                file={item}
                                size={36}
                                shared={isSystemFolder(item)}
                            />
                            </div>
                            <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" title={displayName(item)}>
                                {displayName(item)}
                            </h3>
                        </div>
                        <div className="shrink-0">
                            <RepositoryOptionsItem node={item} onSelect={onSelect} selected={selected} locked={isSystemFolder(item) || isGalleryFolder(item)} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

