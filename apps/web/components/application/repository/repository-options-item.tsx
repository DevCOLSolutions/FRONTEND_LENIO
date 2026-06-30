import React from 'react'
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Download, EllipsisIcon, FolderInput, Info, Link, Share2, SquarePen, Star, Trash, UserPlus } from 'lucide-react'
import { RepoNode } from '@/types/RepoNode'

type RepositoryOptionsItemProps = {
    node: RepoNode
    onSelect: (node: RepoNode | null) => void
    selected: RepoNode | null
}

const RepositoryOptionsItem = ({ node, onSelect, selected }: RepositoryOptionsItemProps) => {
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
                            onSelect(null)
                        } else {
                            onSelect(node)
                        }
                    }}>
                        <Info />
                        Detalles
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Download />
                        Descargar
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <SquarePen />
                        Propiedades
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>

                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger><Share2 />Compartir</DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                            <DropdownMenuSubContent className='w-48'>
                                <DropdownMenuItem>
                                    <UserPlus />
                                    Compatir
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <Link />
                                    Copiar Link
                                </DropdownMenuItem>

                            </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                    </DropdownMenuSub>

                    <DropdownMenuItem>
                        <FolderInput />
                        Mover</DropdownMenuItem>
                    <DropdownMenuItem>
                        <Star />
                        Añadir a favoritos
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem className='text-destructive'>
                        <Trash />
                        Eliminar
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryOptionsItem