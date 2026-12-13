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
    { id: "favorites", label: "Favoritos", icon: Star },
    { id: "recent", label: "Recientes", icon: Clock },
    { id: "trash", label: "Papelera", icon: Trash2 },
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
        <div className='my-4'>
            <div className="">
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {sections.map((s) => {
                            const isSelected = section === s.id
                            return (
                                <Button
                                    key={s.id}
                                    onClick={() => handleSectionChange(s.id as Section)}
                                    variant="outline"
                                    size="sm"
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all select-none",
                                        isSelected
                                            ? "bg-accent text-accent-foreground font-semibold border-foreground/30 shadow-2xs"
                                            : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                                    )}
                                >
                                    <s.icon className={cn("size-3.5", isSelected ? "text-primary" : "text-muted-foreground")} />
                                    <span>{s.label}</span>
                                </Button>
                            )
                        })}
                    </div>
                    <div className="flex items-center gap-3">
                        {section !== "trash" && (
                            <RepositoryCreate
                                currentFolderId={currentFolderId}
                                trigger={
                                    <Button size="sm" className="h-8 rounded-xl text-xs gap-1.5 !bg-[#19303E] !text-white shadow-xs">
                                        <Plus className="size-3.5" />
                                        Nuevo
                                    </Button>
                                }
                            />
                        )}
                        <RepositoryFilters
                            sortBy={sortBy}
                            setSortBy={setSortBy}
                            typeFilter={typeFilter}
                            setTypeFilter={setTypeFilter}
                        />
                        <ButtonGroup>
                            <Button
                                size="sm"
                                variant={view === "list" ? "default" : "outline"}
                                className={cn("h-8 rounded-l-xl text-xs px-2.5", view === "list" && "!bg-[#19303E] !text-white")}
                                onClick={() => setView("list")}
                                title="Vista de lista"
                            >
                                <List className="size-4" />
                            </Button>
                            <Button
                                size="sm"
                                variant={view === "grid" ? "default" : "outline"}
                                className={cn("h-8 rounded-r-xl text-xs px-2.5", view === "grid" && "!bg-[#19303E] !text-white")}
                                onClick={() => setView("grid")}
                                title="Vista de cuadrícula"
                            >
                                <LayoutGrid className="size-4" />
                            </Button>
                        </ButtonGroup>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default RepositoryToolbar