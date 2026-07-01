import React from 'react'
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuPortal, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Download, EllipsisIcon, FolderInput, Info, Link, Share2, SquarePen, Star, Trash, UserPlus } from 'lucide-react'
import { RepoNode } from '@/types/RepoNode'
import { useRepository } from '@/context/context-repository'
import { useModalStore } from '@/store/modal-store'
import { sileo } from 'sileo'

type RepositoryOptionsItemProps = {
    node: RepoNode
}

const RepositoryOptionsItem = ({ node }: RepositoryOptionsItemProps) => {
    const { selected, setSelected, } = useRepository()
    const { open } = useModalStore()

    const downloadResouce = () => {

        sileo.action({
            title: "Descargando",
            fill: "black",
            icon: <Download className="size-3.5 text-white!" />,
            styles: {
                title: "text-white!",
                description: "text-white/75!",
                badge: "bg-white/20!",
                button: "bg-white/10! hover:bg-white/15!",
            },
            description: "Comenzando la descarga de tu archivo",
        });
    }
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                    <EllipsisIcon className="size-5 cursor-pointer" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => {
                        if (selected?.id === node.id) {
                            setSelected(null)
                        } else {
                            setSelected(node)
                        }
                    }}>
                        <Info />
                        Detalles
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={downloadResouce}>
                        <Download />
                        Descargar
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => open("edit-folder", {
                        resourceId: node.id,
                        resourceName: node.name,
                        resourceType: node.type,
                        paletteId: node.paletteId,
                    })}>
                        <SquarePen />
                        Propiedades
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => open("share", {
                        resourceId: node.id,
                        resourceName: node.name,
                        resourceType: node.type,
                    })}>
                        <Share2 />Compartir
                    </DropdownMenuItem>
                    {/* <DropdownMenuItem>
                        <FolderInput />
                        Mover
                    </DropdownMenuItem> */}
                    <DropdownMenuItem>
                        <Star />
                        Añadir a favoritos
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        onClick={() => open("delete", {
                            resourceId: node.id,
                            resourceName: node.name,
                            resourceType: node.type,
                        })}
                        className='text-destructive'>
                        <Trash />
                        Eliminar
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryOptionsItem