import { Button } from '@workspace/ui/components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { ArrowDown01, ArrowDownAZ, ArrowUpAZ, CalendarClock, ChevronDown, Search, Trophy } from 'lucide-react'
import React, { useState } from 'react'
import { cn } from '@workspace/ui/lib/utils'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import { Field } from '@workspace/ui/components/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@workspace/ui/components/select'
type ClassStudentsFiltersProps = {
    search: string
    setSearch: (search: string) => void
}
const desempenos = ["Bajo", "Alto", "Básico", "Superior"]
const ClassStudentsFilters = ({ search, setSearch }: ClassStudentsFiltersProps) => {
    const [desempeno, setDesempeno] = useState<string>("")

    return (
        <div className='mb-3 gap-2 flex items-center justify-between w-full'>
            <div className="flex items-center  ">
                <InputGroup className="min-w-sm">
                    <InputGroupInput
                        placeholder="Buscar estudiante..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <InputGroupAddon align="inline-start">
                        <Search className="text-muted-foreground size-4" />
                    </InputGroupAddon>
                </InputGroup>

            </div>
            <div className="flex gap-2 ">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild className='min-w-40'>
                        <Button variant="outline">
                            Desempeño: <b>{desempeno || "Todos"}</b>
                            <ChevronDown className="size-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="">
                        {desempenos.map((d) => (
                            <DropdownMenuItem
                                key={d}
                                onClick={() => setDesempeno(d)}
                            >
                                {d}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
                <Select defaultValue="name-asc">
                    <SelectTrigger className="w-[200px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Ordenar por</SelectLabel>
                            <SelectItem value="name-asc"><ArrowDownAZ />Nombre ascendente</SelectItem>
                            <SelectItem value="name-desc"><ArrowUpAZ /> Nombre descendente</SelectItem>
                            <SelectItem value="promedio"><Trophy />Promedio</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>

            </div>
        </div>
    )
}

export default ClassStudentsFilters