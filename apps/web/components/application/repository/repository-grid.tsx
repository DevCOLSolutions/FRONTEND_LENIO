import { RepoIcon } from "@/lib/repositorio-icons"
import { cn } from "@workspace/ui/lib/utils"
import RepositoryOptionsItem from "./repository-options-item"
import { useIsGalleryFolder } from "@/hooks/repository/use-gallery-folder"
import { RepoNode } from "@/types/RepoNode"
import { useModalStore } from "@/store/modal-store"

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
    const open = useModalStore((state) => state.open)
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
                    onDoubleClick={() => {
                        if (item.type === "folder") {
                            onOpenFolder(item)
                        } else {
                            const isPdf = item.mimeType === "application/pdf" || item.name?.toLowerCase().endsWith(".pdf")
                            open(isPdf ? "preview-pdf" : "preview-file", {
                                node: item,
                                resourceId: item.publicId || item.id,
                                resourceName: item.name,
                                mimeType: item.mimeType || undefined,
                                sizeInBytes: item.sizeInBytes || item.size || undefined,
                            })
                        }
                    }}
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="shrink-0">
                                <RepoIcon
                                type={item.type}
                                paletteId={item.paletteId}
                                color={item.color}
                                size={36}
                                shared={isSystemFolder(item)}
                            />
                            </div>
                            <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground" title={item.name}>
                                {item.name}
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

