"use client"

import React, { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { useCreateCourseGroup } from "@/hooks/academic/use-academic-hierarchy"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { AcademicGrade, CreateCourseGroupPayload } from "@/types/academic-hierarchy"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

interface CourseCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    grades: AcademicGrade[]
    initialGradeId?: string
    academicYear?: number
    onSuccess?: (courseName: string) => void
}

export function CourseCreateDialog({
    open,
    onOpenChange,
    grades,
    initialGradeId,
    academicYear,
    onSuccess,
}: CourseCreateDialogProps) {
    const { id: academicYearId, label: yearLabel } = useSchoolYear()
    const createCourseMutation = useCreateCourseGroup()
    const { data: members = [] } = useWorkspaceMembers()

    const [gradeId, setGradeId] = useState(initialGradeId || "")
    const [name, setName] = useState("")
    const [shortCode, setShortCode] = useState("")
    const [shift, setShift] = useState("Mañana")
    const [classroom, setClassroom] = useState("")
    const [directorTeacherId, setDirectorTeacherId] = useState("none")
    const [capacity, setCapacity] = useState<string>("")

    useEffect(() => {
        if (open) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Seleccionar el grado inicial del curso al abrir el modal
            setGradeId(initialGradeId || (grades[0]?.id ?? ""))
        }
    }, [open, initialGradeId, grades])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!academicYear) {
            sileo.error({
                title: "Año lectivo requerido",
                description: "Se requiere un año lectivo activo para crear cursos.",
            })
            return
        }

        if (!gradeId) {
            sileo.error({
                title: "Grado requerido",
                description: "Selecciona el grado al cual pertenecerá el curso.",
            })
            return
        }

        if (!name.trim()) {
            sileo.error({
                title: "Nombre requerido",
                description: "Por favor ingresa el nombre del curso (ej. 10-A, Primero 1).",
            })
            return
        }

        const parsedCapacity = capacity.trim() ? Number(capacity) : undefined

        const payload: CreateCourseGroupPayload = {
            academicGradePublicId: gradeId,
            academicYear,
            academicYearPublicId: academicYearId,
            name: name.trim(),
            shortCode: shortCode.trim() ? shortCode.trim().toUpperCase() : undefined,
            shift: shift || undefined,
            classroom: classroom.trim() || undefined,
            directorTeacherId: directorTeacherId && directorTeacherId !== "none" ? directorTeacherId : undefined,
            capacity: parsedCapacity && parsedCapacity > 0 ? parsedCapacity : undefined,
        }

        try {
            await createCourseMutation.mutateAsync(payload)
            onSuccess?.(payload.name)
            onOpenChange(false)
            setName("")
            setShortCode("")
            setClassroom("")
            setDirectorTeacherId("none")
            setCapacity("")
        } catch {
            // Error manejado en hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                <DialogHeader className="space-y-1 text-left">
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        Crear nuevo curso
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        {academicYear
                            ? `Habilita un nuevo grupo escolar para el año lectivo ${yearLabel}.`
                            : "Habilita un nuevo grupo escolar en la institución."}
                    </DialogDescription>
                </DialogHeader>

                {!academicYear && (
                    <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                        No hay año lectivo seleccionado. Configura o activa un año lectivo antes de habilitar cursos.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-foreground">
                            Grado académico <span className="text-destructive">*</span>
                        </Label>
                        <Select value={gradeId} onValueChange={setGradeId}>
                            <SelectTrigger className="">
                                <SelectValue placeholder="Seleccionar grado..." />
                            </SelectTrigger>
                            <SelectContent>
                                {grades.map((g) => (
                                    <SelectItem key={g.id} value={g.id} className="text-sm">
                                        {g.name} {g.shortCode ? `(${g.shortCode})` : ""}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">
                                Nombre del curso <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej: 10-A, Primero 1"
                                className=""
                                autoFocus
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Código corto</Label>
                            <Input
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value.toUpperCase())}
                                placeholder="Ej: 10A"
                                maxLength={12}
                                className="font-mono uppercase"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Jornada escolar</Label>
                            <Select value={shift} onValueChange={setShift}>
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Mañana" className="text-sm">Mañana</SelectItem>
                                    <SelectItem value="Tarde" className="text-sm">Tarde</SelectItem>
                                    <SelectItem value="Única" className="text-sm">Jornada Única</SelectItem>
                                    <SelectItem value="Completa" className="text-sm">Completa</SelectItem>
                                    <SelectItem value="Nocturna" className="text-sm">Nocturna</SelectItem>
                                    <SelectItem value="Sabatina" className="text-sm">Sabatina</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Cupo máximo (opcional)</Label>
                            <Input
                                type="number"
                                min={1}
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                placeholder="Sin límite fijo"
                                className=""
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Aula / Salón (opcional)</Label>
                            <Input
                                value={classroom}
                                onChange={(e) => setClassroom(e.target.value)}
                                placeholder="Ej: Aula 204, Bloque B"
                                className=""
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium text-foreground">Director de curso (opcional)</Label>
                            <Select value={directorTeacherId} onValueChange={setDirectorTeacherId}>
                                <SelectTrigger className="">
                                    <SelectValue placeholder="Sin asignar" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none" className="text-sm">Sin asignar</SelectItem>
                                    {members.map((m) => (
                                        <SelectItem key={m.userId} value={m.userId} className="text-sm">
                                            {m.fullName || m.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={createCourseMutation.isPending || !name.trim() || !gradeId || !academicYear}
                            className="gap-1.5"
                        >
                            {createCourseMutation.isPending && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            <span>Crear curso</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
