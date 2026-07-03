import { Button } from '@workspace/ui/components/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { ArrowDown01, ArrowDownAZ, ArrowUpAZ, CalendarClock, ChevronDown, Search } from 'lucide-react'
import React from 'react'
import { cn } from '@workspace/ui/lib/utils'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import { Field } from '@workspace/ui/components/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@workspace/ui/components/select'

type ListClassFiltersProps = {
    anio: number,
    setAnio: (anio: number) => void
}

const anios = [2026, 2025, 2024, 2023]
const ListClassFilters = ({ anio, setAnio }: ListClassFiltersProps) => {

    return (
        <div className='mb-3 flex items-center justify-between w-full'>
            <div className="">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline">
                            Año lectivo: <b>{anio}</b>
                            <ChevronDown className="size-4 ml-2" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {anios.map((a) => (
                            <DropdownMenuItem
                                key={a}
                                onClick={() => setAnio(a)}
                                className={cn(anio === a && "text-primary font-medium")}
                            >
                                {a}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <div className="flex gap-2 ">
                <Field className="max-w-sm">
                    <InputGroup>
                        <InputGroupInput id="inline-start-input" placeholder="Buscar en tus clases..." />
                        <InputGroupAddon align="inline-start">
                            <Search className="text-muted-foreground" />
                        </InputGroupAddon>
                    </InputGroup>
                </Field>

                <Select defaultValue="name-asc">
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
                <Select>
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Todos los grados" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Todos los grados</SelectLabel>
                            <SelectItem value="all">Todos</SelectItem>
                            <SelectItem value="pre-school">Pre-escolar</SelectItem>
                            <SelectItem value="1st-grade">1° grado</SelectItem>
                            <SelectItem value="2nd-grade">2° grado</SelectItem>
                            <SelectItem value="3rd-grade">3° grado</SelectItem>
                            <SelectItem value="4th-grade">4° grado</SelectItem>
                            <SelectItem value="5th-grade">5° grado</SelectItem>
                            <SelectItem value="6th-grade">6° grado</SelectItem>
                            <SelectItem value="7th-grade">7° grado</SelectItem>
                            <SelectItem value="8th-grade">8° grado</SelectItem>
                            <SelectItem value="9th-grade">9° grado</SelectItem>
                            <SelectItem value="10th-grade">10° grado</SelectItem>
                            <SelectItem value="11th-grade">11° grado</SelectItem>
                            <SelectItem value="12th-grade">12° grado</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}

export default ListClassFilters