"use client"

import React, { useState } from 'react'
import { useClases } from '@/hooks/classes/use-clases'
import { BookOpen, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'

import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import ClassRowDetails from './card-class-row-school'

import ListClassFilters from './list-class-filters'

export default function ListClasses() {
    const [anio, setAnio] = useState(2026)
    const { data, isLoading } = useClases({ año: anio })
    const activas = data?.items.filter(c => c.estado === "activa") ?? []
    const archivadas = data?.items.filter(c => c.estado === "archivada") ?? []
    const allClases = [...activas, ...archivadas]

    if (isLoading) {
        return (
            <div className="border rounded-xl overflow-hidden">
                <div className="border-b px-4 py-3 grid grid-cols-[2fr_1fr_1fr_2fr_1fr_auto] gap-4 bg-muted/30">
                    {["Clase", "Grado", "Estudiantes", "Última actividad", "Estado", "Acciones"].map(h => (
                        <div key={h} className="h-4 bg-muted rounded animate-pulse" />
                    ))}
                </div>
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="px-4 py-4 border-b last:border-b-0 grid grid-cols-[2fr_1fr_1fr_2fr_1fr_auto] gap-4 items-center">
                        {[...Array(6)].map((_, j) => (
                            <div key={j} className="h-5 bg-muted rounded animate-pulse" />
                        ))}
                    </div>
                ))}
            </div>
        )
    }

    if (allClases.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl">
                <BookOpen className="size-10 text-muted-foreground mb-3" />
                <p className="text-sm font-medium">No tienes clases en {anio}</p>
                <p className="text-xs text-muted-foreground mt-1">
                    Crea tu primera clase para comenzar
                </p>
                <Button className="mt-4">
                    <Plus className="size-4" />
                    Nueva clase
                </Button>
            </div>
        )
    }




    return (
        <>
            <div className='flex flex-row'>
                <ListClassFilters anio={anio} setAnio={setAnio} />
            </div>
            <div className="flex flex-col gap-0 border rounded-2xl ">

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="px-8 w-[10px]">Clases</TableHead>
                            <TableHead className='text-center'>Grado</TableHead>
                            <TableHead className='text-center'>Estudiantes</TableHead>
                            <TableHead className="text-center">Estado</TableHead>
                            <TableHead className="text-right pr-4">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allClases.map((clase) => (
                            <ClassRowDetails key={clase.id} clase={clase} />
                        ))}

                    </TableBody>
                </Table>
                {/* Tabla */}


                {/* Footer de la tabla */}
                {/* <div className="flex items-center justify-between mt-3 px-1">
                <p className="text-xs text-muted-foreground">

                </p>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="size-7" disabled>
                        <ChevronLeft className="size-3.5" />
                    </Button>
                    <span className="text-xs font-medium px-2 py-1 rounded-md bg-primary text-primary-foreground min-w-[28px] text-center">
                        1
                    </span>
                    <Button variant="outline" size="icon" className="size-7" disabled>
                        <ChevronRight className="size-3.5" />
                    </Button>
                </div>
            </div> */}
            </div>
        </>
    )
}
