import { Button } from '@workspace/ui/components/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import { FileDown, Plus, Search } from 'lucide-react'
import React from 'react'
import ClassStudentsToolbarDownloads from './class-students-toolbar-downloads'
import ClassStudentsFilters from './class-students-filters'
import { useModalStore } from '@/store/modal-store'


interface ClassStudentsToolbarProps {
    className: string
    search: string
    setSearch: (search: string) => void
}
const ClassStudentsToolbar = ({ className, search, setSearch }: ClassStudentsToolbarProps) => {
    const { open } = useModalStore()
    return (

        <div className="flex items-center gap-2 px-3 my-4 justify-between">
            <div className="flex items-center ">
                <ClassStudentsFilters search={search} setSearch={setSearch} />
            </div>
            <div className="flex items-center gap-2">
                <Button onClick={() => open("add-student-class", {
                    className: className
                })}>
                    <Plus className="size-4" />Estudiante
                </Button>
                <ClassStudentsToolbarDownloads />
            </div>
        </div>
    )
}

export default ClassStudentsToolbar