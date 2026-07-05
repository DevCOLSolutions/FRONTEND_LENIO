import { useRepository } from "@/context/context-repository"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { ArrowDown01, ArrowDownAZ, CalendarClock, ArrowUpAZ, ListFilterPlus, BookOpen, StickyNote, CheckSquare, FileStack } from 'lucide-react'

export type SortBy = "name-asc" | "name-desc" | "date" | "size"
export type TypeFilter = "all" | "folder" | "document" | "note" | "format"

type RepositoryFilterProps = {
    sortBy: SortBy
    setSortBy: (sortBy: SortBy) => void
    typeFilter: TypeFilter
    setTypeFilter: (typeFilter: TypeFilter) => void
}
const RepositoryFilters = ({ sortBy, setSortBy, typeFilter, setTypeFilter }: RepositoryFilterProps) => {
    return (
        <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
                <SelectTrigger className="w-[200px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectLabel>Ordenar por</SelectLabel>
                        <SelectItem value="name-asc"><ArrowDownAZ />Nombre ascendente</SelectItem>
                        <SelectItem value="name-desc"><ArrowUpAZ /> Nombre descendente</SelectItem>
                        <SelectItem value="date"><CalendarClock /> Fecha de modificación</SelectItem>
                        <SelectItem value="size"><ArrowDown01 />Tamaño</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectLabel>Filtrar por</SelectLabel>
                        <SelectItem value="all"><ListFilterPlus /> Todos los tipos</SelectItem>
                        <SelectItem value="document"><BookOpen />Documentos</SelectItem>
                        <SelectItem value="note"><StickyNote /> Notas</SelectItem>
                        <SelectItem value="format"><FileStack /> Formatos</SelectItem>
                        <SelectItem value="folder"><CheckSquare /> Carpetas</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        </div>
    )
}

export default RepositoryFilters