"use client"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { EllipsisIcon, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { DesempenoAcademico, Estudiante } from "@/types/student"
import ClassStudentsDetailStudent from "./class-students-detail-student"
import { useModalStore } from "@/store/modal-store"

export const desempenoConfig: Record<DesempenoAcademico, { label: string; className: string }> = {
    bajo: { label: "Bajo", className: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" },
    basico: { label: "Básico", className: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
    alto: { label: "Alto", className: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
    superior: { label: "Superior", className: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" },
}

interface ClassStudentsListProps {
    items: Estudiante[]
    isLoading: boolean
    className: string
}

export function ClassStudentsList({ items, isLoading, className }: ClassStudentsListProps) {
    const { open } = useModalStore()
    if (isLoading) {
        return (
            <div className="flex flex-col gap-2">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
                ))}
            </div>
        )
    }

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-sm font-medium">No hay estudiantes registrados</p>
                <p className="text-xs text-muted-foreground mt-1 mb-3">
                    Agrega estudiantes para comenzar a registrar su progreso
                </p>
                <Button
                    className="mt-5"
                    onClick={() => open("add-student-class", {
                        className: className
                    })}>
                    <Plus />Agregar estudiantes
                </Button>
            </div>
        )
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    {items[0]?.codigo && <TableHead className="w-10">Código</TableHead>}
                    <TableHead className="w-1">No.</TableHead>
                    <TableHead className="min-w-xs">Estudiante</TableHead>
                    <TableHead className="">Promedio</TableHead>
                    <TableHead className="">Asistencia</TableHead>
                    <TableHead className="">Desempeño</TableHead>
                    <TableHead className="w-10 text-right">Opciones</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.map((estudiante) => {
                    const desempeno = desempenoConfig[estudiante.desempeno]
                    const isEnRiesgo = estudiante.estado === "en-riesgo"

                    return (
                        <TableRow
                            key={estudiante.id}
                            className="cursor-pointer"
                        >
                            <TableHead className="w-2 text-center text-muted-foreground">1</TableHead>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <Avatar className="size-8">
                                        <AvatarFallback className="text-xs">
                                            {estudiante.nombre.charAt(0)}{estudiante.apellido.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-sm font-medium">
                                            {estudiante.nombre} {estudiante.apellido}
                                        </p>
                                        {isEnRiesgo && (
                                            <p className="text-xs text-destructive">En riesgo</p>
                                        )}
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <span className={cn(
                                    "text-sm font-medium",
                                    estudiante.promedio < 3.0 && "text-destructive",
                                    estudiante.promedio >= 4.6 && "text-emerald-600"
                                )}>
                                    {estudiante.promedio.toFixed(1)}
                                </span>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                                        <div
                                            className={cn(
                                                "h-full rounded-full",
                                                estudiante.asistencia >= 80 ? "bg-emerald-500" :
                                                    estudiante.asistencia >= 60 ? "bg-amber-500" : "bg-destructive"
                                            )}
                                            style={{ width: `${estudiante.asistencia}%` }}
                                        />
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {estudiante.asistencia}%
                                    </span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <span className={cn(
                                    "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                                    desempeno.className
                                )}>
                                    {desempeno.label}
                                </span>
                            </TableCell>
                            <TableCell className="text-right">

                                <ClassStudentsDetailStudent estudiante={estudiante} />
                            </TableCell>
                        </TableRow>
                    )
                })}
            </TableBody>
        </Table>
    )
}