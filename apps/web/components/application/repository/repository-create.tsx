import React from 'react'
import { Button } from "@workspace/ui/components/button"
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
import { BookOpen, Bot, Brain, Folder, FolderOpen, FolderUp, Form, StickyNote, Upload } from 'lucide-react'

interface RepositoryCreateProps {
    trigger: React.ReactNode
}

const RepositoryCreate = ({ trigger }: RepositoryCreateProps) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                {trigger}
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-48'>
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Crear</DropdownMenuLabel>
                    <DropdownMenuItem>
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
                    <DropdownMenuItem>
                        <Upload className='size-4' />Subir archivo
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <FolderUp className='size-4' />Subir carpeta
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryCreate