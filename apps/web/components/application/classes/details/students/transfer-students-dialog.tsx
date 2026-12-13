"use client"

import React, { useEffect, useMemo, useState } from "react"
import { ArrowRightLeft } from "lucide-react"
import { sileo } from "sileo"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useClases } from "@/hooks/classes/use-clases"
import { Estudiante } from "@/types/student"

interface TransferStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    students: Estudiante[]
    /** Clase de la que salen los estudiantes: no se ofrece como destino. */
    currentClaseId?: string
    currentClassName?: string
}

/**
 * Traslado de estudiantes a otro curso.
 * Por ahora solo es la interfaz: el traslado se conectará al backend cuando exista el endpoint.
 */
export function TransferStudentsDialog({
    open,
    onOpenChange,
    students,
    currentClaseId,
    currentClassName,
}: TransferStudentsDialogProps) {
    const { data, isLoading } = useClases()
    const [targetId, setTargetId] = useState("")

    useEffect(() => {
        if (!open) setTargetId("")
    }, [open])

    const destinations = useMemo(
        () =>
            (data?.items ?? []).filter(
                (c) => c.estado !== "archivada" && c.id !== currentClaseId && c.nanoId !== currentClaseId
            ),
        [data, currentClaseId]
    )

    const target = destinations.find((c) => (c.id || c.nanoId) === targetId)
    const count = students.length
    const label = count === 1
        ? `${students[0]?.apellido ?? ""} ${students[0]?.nombre ?? ""}`.trim()
        : `${count} estudiantes`

    const handleConfirm = () => {
        if (!target) return
        // Pendiente de conectar: aquí irá la llamada al backend cuando el endpoint esté disponible
        sileo.info({
            title: "Traslado aún no disponible",
            description: "La opción está lista en la interfaz; falta conectarla con el servidor.",
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Trasladar de curso</DialogTitle>
                    <DialogDescription>
                        {currentClassName
                            ? `Mueve a ${label} desde ${currentClassName} a otro curso.`
                            : `Mueve a ${label} a otro curso.`}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-1.5 py-2">
                    <label htmlFor="transfer-target" className="text-xs text-muted-foreground">
                        Curso de destino
                    </label>
                    <Select value={targetId} onValueChange={setTargetId} disabled={isLoading || destinations.length === 0}>
                        <SelectTrigger id="transfer-target" className="w-full">
                            <SelectValue
                                placeholder={
                                    isLoading
                                        ? "Cargando cursos…"
                                        : destinations.length === 0
                                            ? "No hay otros cursos disponibles"
                                            : "Elige un curso"
                                }
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {destinations.map((c) => (
                                <SelectItem key={c.id || c.nanoId} value={c.id || c.nanoId}>
                                    {c.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                    <Button onClick={handleConfirm} disabled={!target}>
                        <ArrowRightLeft className="size-4" />
                        Trasladar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
