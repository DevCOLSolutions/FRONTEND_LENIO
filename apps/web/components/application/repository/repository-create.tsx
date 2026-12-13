import React from 'react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Bot, Folder, FolderUp, Form, StickyNote, Upload } from 'lucide-react'
import { useModalStore } from '@/store/modal-store'

interface RepositoryCreateProps {
    trigger: React.ReactNode
    currentFolderId: string | null
}

const RepositoryCreate = ({ trigger, currentFolderId }: RepositoryCreateProps) => {
    const open = useModalStore((state) => state.open)
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {trigger}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Crear</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => open("create-folder", {
                        parentId: currentFolderId
                    })}>
                        <Folder className='size-4' />Carpeta
                        <DropdownMenuShortcut>Ctrl+B</DropdownMenuShortcut>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Form className='size-4' />Formato
                        <DropdownMenuShortcut>Ctrl+F</DropdownMenuShortcut>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <StickyNote className='size-4' />Nota
                        <DropdownMenuShortcut>Ctrl+N</DropdownMenuShortcut>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem>
                        <Bot className='size-4' />Crear con IA
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => open("upload-file", { parentId: currentFolderId })}>
                        <Upload className='size-4' />Subir archivo
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => open("upload-file", { parentId: currentFolderId })}>
                        <FolderUp className='size-4' />Subir carpeta
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryCreate