"use client"

import React, { useState } from 'react'
import { Button } from '@workspace/ui/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import { FileDown, List } from 'lucide-react'
import { Estudiante } from '@/types/student'
import { ExportStudentsDialog } from './export-students-dialog'

export interface ClassStudentsToolbarDownloadsProps {
    className?: string
    students?: Estudiante[]
    allStudents?: Estudiante[]
    hasActiveFilters?: boolean
    periodName?: string
}

const ClassStudentsToolbarDownloads = ({
    className = "Clase",
    students = [],
    allStudents = [],
    hasActiveFilters = false,
    periodName,
}: ClassStudentsToolbarDownloadsProps) => {
    const [openModal, setOpenModal] = useState(false)

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-10"
                        title="Descargas"
                    >
                        <FileDown className="size-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-max min-w-(--radix-dropdown-menu-trigger-width)">
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            onClick={() => setOpenModal(true)}
                            >
                            <List className="size-4" />
                            <span>Lista de estudiantes</span>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            <ExportStudentsDialog
                open={openModal}
                onOpenChange={setOpenModal}
                className={className}
                students={students}
                allStudents={allStudents}
                hasActiveFilters={hasActiveFilters}
                periodName={periodName}
            />
        </>
    )
}

export default ClassStudentsToolbarDownloads