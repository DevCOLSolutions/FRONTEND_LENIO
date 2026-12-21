"use client"

import { Download, Share2, SquarePen, Trash2, X, Eye } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { RepositoryShareMenuItems } from "./repository-share-menu"
import { cn } from "@workspace/ui/lib/utils"
import { displayName } from "@/lib/repository/file-kind"
import { RepoIcon } from "@/lib/repositorio-icons"
import { useIsGalleryFolder } from "@/hooks/repository/use-gallery-folder"
import { formatDate } from "@/lib/dateFormat"
import { formatBytes } from "@/lib/bytesFormat"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { InlineEdit } from "@workspace/ui/components/InlineEdit"
import { useModalStore } from "@/store/modal-store"
import { useFileDownload } from "@/hooks/repository/use-file-download"
import { RepoNode } from "@/types/RepoNode"

const TYPE_LABELS: Record<RepoNode["type"], string> = {
    folder: "Carpeta",
    document: "Documento",
    note: "Nota",
    format: "Formato",
}

interface RepositoryDetailPanelProps {
    selected: RepoNode | null
    onClose: () => void
    className?: string
    /** Id de la carpeta del sistema de la clase: no se renombra ni se elimina. */
    protectedFolderId?: string | null
}

export function RepositoryDetailPanel({ selected, onClose, className, protectedFolderId }: RepositoryDetailPanelProps) {
    const open = useModalStore((state) => state.open)
    const downloadMutation = useFileDownload()
    const isGalleryFolder = useIsGalleryFolder()

    const handleRename = async (newName: string) => {
        // cuando el backend esté listo:
        // await renameItem({ id: selected.id, name: newName })
        console.log("Renombrar:", selected?.id, "→", newName)
    }

    const isProtected =
        isGalleryFolder(selected) ||
        Boolean(selected) &&
        selected?.type === "folder" &&
        Boolean(protectedFolderId) &&
        (selected?.publicId || selected?.id) === protectedFolderId

    return (
        <div className={cn(
            "absolute right-0 top-32 bottom-0 z-10 w-88 max-w-full bg-background border-l shadow-lg transition-transform duration-300 ease-in-out flex flex-col",
            selected ? "translate-x-0" : "translate-x-full",
            className
        )}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <span className="text-sm font-medium">Detalles</span>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="size-4" />
                </Button>
            </div>

            {selected && (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {/* Identidad */}
                    <div className="flex items-center gap-3 border-b p-4">
                        <div className="shrink-0">
                            <RepoIcon
                                type={selected.type}
                                paletteId={selected.paletteId}
                                color={selected.color}
                                file={selected}
                                size={40}
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            {isProtected ? (
                                <p className="truncate text-base font-semibold">{displayName(selected)}</p>
                            ) : (
                                <InlineEdit
                                    value={selected.name}
                                    onSave={handleRename}
                                    as="p"
                                    className="truncate text-base font-semibold"
                                    inputClassName="text-base"
                                    placeholder="Sin nombre"
                                />
                            )}
                            <p className="text-xs text-muted-foreground">
                                {TYPE_LABELS[selected.type]}
                            </p>
                        </div>
                    </div>

                    {/* Acciones */}
                    <div className="grid grid-cols-2 gap-2 border-b p-4">
                        {selected.type !== "folder" && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        const isPdf = selected.mimeType === "application/pdf" || selected.name?.toLowerCase().endsWith(".pdf")
                                        open(isPdf ? "preview-pdf" : "preview-file", {
                                            node: selected,
                                            resourceId: selected.publicId || selected.id,
                                            resourceName: selected.name,
                                            mimeType: selected.mimeType || undefined,
                                            sizeInBytes: selected.sizeInBytes || selected.size || undefined,
                                        })
                                    }}
                                >
                                    <Eye className="size-4" />
                                    Vista previa
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        const nodeId = selected.publicId || selected.id
                                        if (nodeId) {
                                            downloadMutation.mutate({ nodeId, fileName: selected.name })
                                        }
                                    }}
                                >
                                    <Download className="size-4" />
                                    Descargar
                                </Button>
                            </>
                        )}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">
                                    <Share2 className="size-4" />
                                    Compartir
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-64">
                                <RepositoryShareMenuItems node={selected} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button
                            variant="outline"
                            onClick={() => open("edit-folder", {
                                resourceId: selected.id,
                                resourceName: selected.name,
                                resourceType: selected.type,
                                paletteId: selected.paletteId,
                                nameLocked: isProtected,
                                node: selected,
                            })}
                        >
                            <SquarePen className="size-4" />
                            Propiedades
                        </Button>
                    </div>

                    {/* Información */}
                    <dl className="divide-y p-4 py-2 text-sm">
                        <div className="flex items-center justify-between gap-3 py-3">
                            <dt className="text-muted-foreground">Propietario</dt>
                            <dd className="flex min-w-0 items-center gap-2 font-medium">
                                <Avatar className="size-6">
                                    <AvatarFallback className="text-xs">
                                        {(selected.owner.name || "?").charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="truncate">{selected.owner.name || "—"}</span>
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 py-3">
                            <dt className="text-muted-foreground">Tamaño</dt>
                            <dd className="font-medium">{formatBytes(selected.size)}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 py-3">
                            <dt className="text-muted-foreground">Modificado</dt>
                            <dd className="font-medium">{formatDate(selected.modifiedAt)}</dd>
                        </div>
                    </dl>

                    {/* Zona de eliminación: no aplica a la carpeta del sistema */}
                    {!isProtected && (
                        <div className="mt-auto border-t p-4">
                            <Button
                                variant="destructive"
                                className="w-full"
                                onClick={() => open("delete", {
                                    resourceId: selected.publicId || selected.id,
                                    resourceName: selected.name,
                                    resourceType: selected.type,
                                    childrenCount: selected.childrenCount,
                                })}
                            >
                                <Trash2 className="size-4" />
                                Mover a la papelera
                            </Button>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}