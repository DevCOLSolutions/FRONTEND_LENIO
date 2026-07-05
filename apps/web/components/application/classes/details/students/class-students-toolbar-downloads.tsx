import { Button } from '@workspace/ui/components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { FileDown, List, ListChecks, ScrollText } from 'lucide-react'
import React from 'react'

const ClassStudentsToolbarDownloads = () => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline"><FileDown /> Descargas</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className='w-fit' align='end'>
                <DropdownMenuGroup>
                    <DropdownMenuItem>
                        <List />
                        Lista de estudiantes
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <ScrollText />
                        Consolidado de valoraciones
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <ListChecks />
                        Consolidado de asistencia
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default ClassStudentsToolbarDownloads