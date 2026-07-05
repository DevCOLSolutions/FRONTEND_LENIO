import { Star, Plus, List, LayoutGrid, Trash2, Users, Clock, PackageOpen } from "lucide-react"
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { ButtonGroup } from "@workspace/ui/components/button-group"
import RepositoryFilters from './repository-filters'
import RepositoryCreate from './repository-create'
import { Section, useRepository } from '@/context/context-repository'

const sections = [
    { id: "mine", label: "Mi unidad", icon: PackageOpen },
    { id: "shared", label: "Compartidos conmigo", icon: Users },
    { id: "trash", label: "Papelera", icon: Trash2 },
    { id: "favorites", label: "Favoritos", icon: Star },
    { id: "recent", label: "Recientes", icon: Clock }
]

type repositoryToolbarProps = {
    currentFolderId: string | null
}

const RepositoryToolbar = ({ currentFolderId }: repositoryToolbarProps) => {
    const {
        view, setView,
        section, handleSectionChange,
        sortBy, setSortBy,
        typeFilter, setTypeFilter
    } = useRepository()

    return (
        <div className='my-4 '>
            <div className="">
                <div className="flex items-center justify-between ">
                    <div className="flex items-center gap-2 ">
                        {sections.map((s) => (
                            <Button
                                key={s.id}
                                onClick={() => handleSectionChange(s.id as Section)}
                                variant={section === s.id ? "outline" : "outline"}
                                className={cn(
                                    "flex items-center border gap-2 px-3 py-1.5 rounded-lg text-sm whitespace-nowrap transition-colors",
                                    section === s.id ? "bg-accent" : ""
                                )}
                            >
                                <s.icon className="size-4" />
                                {s.label}
                            </Button>
                        ))}
                    </div>
                    <div className="flex items-center gap-3">
                        <RepositoryCreate
                            currentFolderId={currentFolderId}
                            trigger={
                                <Button >
                                    <Plus className="size-4" />
                                    Nuevo
                                </Button>} />
                        <RepositoryFilters
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            typeFilter={typeFilter}
                            setTypeFilter={setTypeFilter}
                        />

                        <div className="flex items-center gap-2">
                            <ButtonGroup>
                                <Button variant={view === "list" ? "outline" : "outline"}
                                    className={cn("rounded-r-none", view === "list" && "bg-accent")}
                                    onClick={() => (setView("list"))}>
                                    <List className="size-4" />
                                </Button>
                                <Button variant={view === "grid" ? "outline" : "outline"}
                                    className={cn("rounded-l-none border-l", view === "grid" && "bg-accent")}
                                    onClick={() => (setView("grid"))}>
                                    <LayoutGrid className="size-4" />
                                </Button>
                            </ButtonGroup>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RepositoryToolbar