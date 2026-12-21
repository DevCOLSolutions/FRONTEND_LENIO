import React from 'react'
import { FavoriteMenuItem } from "@/components/application/favorites/favorite-menu-item"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Download, EllipsisIcon, Info, Share2, SquarePen, Trash, Eye } from 'lucide-react'
import { RepoNode } from '@/types/RepoNode'
import { useModalStore } from '@/store/modal-store'
import { useFileDownload } from '@/hooks/repository/use-file-download'
import { RepositoryShareMenuItems } from './repository-share-menu'

type RepositoryOptionsItemProps = {
    node: RepoNode
    onSelect: (item: RepoNode | null) => void
    selected: RepoNode | null
    /** Carpeta del sistema: no se puede eliminar ni renombrar. */
    locked?: boolean
}

const RepositoryOptionsItem = ({ node, onSelect, selected, locked = false }: RepositoryOptionsItemProps) => {
    const open = useModalStore((state) => state.open)
    const downloadMutation = useFileDownload()

    const downloadResouce = () => {
        const nodeId = node.publicId || node.id
        if (nodeId) {
            downloadMutation.mutate({ nodeId, fileName: node.name })
        }
    }
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="size-10 text-muted-foreground"
                    aria-label={`Más opciones de ${node.name}`}
                    title="Más opciones"
                >
                    <EllipsisIcon className="size-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => {
                        if (selected?.id === node.id) {
                            onSelect(null)
                        } else {
                            onSelect(node)
                        }
                    }}>
                        <Info />
                        Detalles
                    </DropdownMenuItem>
                    {node.type !== "folder" && (
                        <DropdownMenuItem onClick={() => {
                            const isPdf = node.mimeType === "application/pdf" || node.name?.toLowerCase().endsWith(".pdf")
                            open(isPdf ? "preview-pdf" : "preview-file", {
                                node,
                                resourceId: node.publicId || node.id,
                                resourceName: node.name,
                                mimeType: node.mimeType || undefined,
                                sizeInBytes: node.sizeInBytes || node.size || undefined,
                            })
                        }}>
                            <Eye className="size-4" />
                            Vista previa
                        </DropdownMenuItem>
                    )}
                    <FavoriteMenuItem type="repository-node" targetPublicId={node.publicId || node.id} name={node.name} />
                    <DropdownMenuItem onClick={downloadResouce}>
                        <Download />
                        Descargar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => open("edit-folder", {
                        resourceId: node.id,
                        resourceName: node.name,
                        resourceType: node.type,
                        paletteId: node.paletteId,
                        nameLocked: locked,
                        node,
                    })}>
                        <SquarePen />
                        Propiedades
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <Share2 />Compartir
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="w-64">
                            <RepositoryShareMenuItems node={node} />
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    {/* <DropdownMenuItem>
                        <FolderInput />
                        Mover
                    </DropdownMenuItem> */}
                </DropdownMenuGroup>
                {!locked && (
                    <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            onClick={() => open("delete", {
                                resourceId: node.publicId || node.id,
                                resourceName: node.name,
                                resourceType: node.type,
                                childrenCount: node.childrenCount,
                            })}
                            variant="destructive">
                            <Trash />
                            Mover a la papelera
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryOptionsItem