"use client"

import React, { useEffect, useMemo, useState } from "react"
import { CircleHelp } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { useTransferStudents } from "@/hooks/classes/use-transfer-students"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useClases } from "@/hooks/classes/use-clases"
import { Estudiante } from "@/types/student"
import { transferDestinations } from "@/lib/transfer-destinations"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"

interface TransferStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    students: Estudiante[]
    /** Clase de la que salen los estudiantes: no se ofrece como destino. */
    currentClaseId?: string
    currentClassName?: string
    onTransferred?: () => void
}

/** Traslado de estudiantes a otra clase del mismo grado, asignatura y año. */
export function TransferStudentsDialog({
    open,
    onOpenChange,
    students,
    currentClaseId,
    currentClassName,
    onTransferred,
}: TransferStudentsDialogProps) {
    const transfer = useTransferStudents()
    const { data, isLoading } = useClases()
    const [targetId, setTargetId] = useState("")
    const [reason, setReason] = useState("")

    useEffect(() => {
        if (!open) {
            setTargetId("")
            setReason("")
        }
    }, [open])

    const destinations = useMemo(() => transferDestinations(data?.items ?? [], currentClaseId), [data, currentClaseId])

    const target = destinations.find((c) => (c.id || c.nanoId) === targetId)
    const count = students.length
    const label = count === 1
        ? `${students[0]?.apellido ?? ""} ${students[0]?.nombre ?? ""}`.trim()
        : `${count} estudiantes`

    const handleConfirm = async () => {
        if (!target || !currentClaseId) return
        try {
            await transfer.mutateAsync({
                sourceClaseId: currentClaseId,
                targetClaseId: target.id || target.nanoId,
                targetName: target.nombre,
                reason,
                studentIds: students.map((s) => s.id || s.studentId || s.nanoId || "").filter(Boolean),
            })
            onOpenChange(false)
            onTransferred?.()
        } catch {
            // El aviso lo da el hook; el diálogo se queda abierto para reintentar
        }
    }

    return (
        <Dialog open={open} onOpenChange={(next) => !transfer.isPending && onOpenChange(next)}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Estudiantes</span>
                    <div className="flex items-center gap-1">
                        <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Trasladar de clase</DialogTitle>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Qué pasa con las notas y la asistencia">
                                    <CircleHelp className="size-4" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="start" className="w-72 text-sm">
                                <p className="font-medium">Qué pasa al trasladar</p>
                                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-muted-foreground">
                                    <li>De los periodos cerrados pasa la definitiva. Cuenta para el año si las dos clases usan la misma escala.</li>
                                    <li>El periodo abierto empieza de cero y la asistencia cuenta desde el traslado.</li>
                                    <li>En esta clase queda como trasladado, con sus notas y asistencia para consultar.</li>
                                </ul>
                            </PopoverContent>
                        </Popover>
                    </div>
                    <DialogDescription className="text-sm text-muted-foreground">
                        {currentClassName
                            ? `Mueve a ${label} desde ${currentClassName} a otra clase.`
                            : `Mueve a ${label} a otra clase.`}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-1.5 px-2">
                    <label htmlFor="transfer-target" className="text-xs text-muted-foreground">
                        Clase de destino (mismo grado y asignatura)
                    </label>
                    <Select value={targetId} onValueChange={setTargetId} disabled={isLoading || destinations.length === 0}>
                        <SelectTrigger id="transfer-target" className="w-full">
                            <SelectValue
                                placeholder={
                                    isLoading
                                        ? "Cargando clases…"
                                        : destinations.length === 0
                                            ? "No hay otra clase del mismo grado y asignatura"
                                            : "Elige una clase"
                                }
                            />
                        </SelectTrigger>
                        <SelectContent>
                            {destinations.map((c) => (
                                <SelectItem key={c.id || c.nanoId} value={c.id || c.nanoId}>
                                    <span
                                        className="flex size-5 shrink-0 items-center justify-center rounded-md text-white [&_*]:!text-white"
                                        style={{ backgroundColor: lenioPalette.find((p) => p.id === c.paletteId || p.hex === c.colorHex)?.hex ?? c.colorHex ?? lenioPalette[0]?.hex }}
                                        aria-hidden="true"
                                    >
                                        {/* Para distinguir clases que se llaman igual */}
                                        <WorkspaceIcon iconId={c.iconId} size={12} />
                                    </span>
                                    {c.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        maxLength={500}
                        rows={2}
                        aria-label="Motivo del traslado"
                        placeholder="Motivo (opcional)"
                        className="mt-2"
                    />
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={transfer.isPending}>
                        Cancelar
                    </Button>
                    <Button onClick={handleConfirm} disabled={!target || transfer.isPending}>
                        {transfer.isPending ? "Trasladando…" : "Trasladar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
