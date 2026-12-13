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
import { Switch } from "@workspace/ui/components/switch"
import { useUpdateCourseGroup } from "@/hooks/academic/use-academic-hierarchy"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { CourseGroup, AcademicGrade } from "@/types/academic-hierarchy"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"

interface CourseEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    course: CourseGroup | null
    grades: AcademicGrade[]
    onSuccess?: (courseName: string) => void
}

export function CourseEditDialog({
    open,
    onOpenChange,
    course,
    grades: _grades,
    onSuccess,
}: CourseEditDialogProps) {
    const updateCourseMutation = useUpdateCourseGroup()
    const { data: members = [] } = useWorkspaceMembers()

    const [name, setName] = useState("")
    const [shortCode, setShortCode] = useState("")
    const [shift, setShift] = useState("Mañana")
    const [classroom, setClassroom] = useState("")
    const [directorTeacherId, setDirectorTeacherId] = useState("none")
    const [capacity, setCapacity] = useState<string>("")
    const [isActive, setIsActive] = useState(true)

    useEffect(() => {
        if (open && course) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Sincroniza estado inicial con el curso consultado
            setName(course.name || "")
            setShortCode(course.shortCode || "")
            setShift(course.shift || "Mañana")
            setClassroom(course.classroom || "")
            setDirectorTeacherId(course.directorTeacherId || "none")
            setCapacity(course.capacity !== undefined && course.capacity !== null ? String(course.capacity) : "")
            setIsActive(course.isActive !== false)
        }
    }, [open, course])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!course) return

        if (!name.trim()) {
            sileo.error({
                title: "Nombre requerido",
                description: "Por favor ingresa el nombre del curso (ej. 10-A, Primero 1).",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        const parsedCapacity = capacity.trim() ? Number(capacity) : undefined

        try {
            await updateCourseMutation.mutateAsync({
                courseId: course.id || course.publicId || "",
                payload: {
                    name: name.trim(),
                    shortCode: shortCode.trim() ? shortCode.trim().toUpperCase() : null,
                    shift: shift || null,
                    classroom: classroom.trim() || null,
                    directorTeacherId: directorTeacherId && directorTeacherId !== "none" ? directorTeacherId : null,
                    capacity: parsedCapacity && parsedCapacity > 0 ? parsedCapacity : course.capacity,
                    isActive,
                },
            })

            onSuccess?.(name.trim())
            onOpenChange(false)
        } catch {
            // El error es manejado por la mutación
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                <DialogHeader className="space-y-1 text-left">
                    <DialogTitle className="text-lg font-semibold text-foreground">
                        Editar curso
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Modifica los parámetros organizativos del curso {course?.name ? `"${course.name}"` : ""}.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="col-span-2 space-y-1.5">
                            <Label htmlFor="edit-course-name" className="text-xs font-medium text-foreground">
                                Nombre del curso <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="edit-course-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej. 10-A, 1° B"
                                className=""
                                autoFocus
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-course-shortCode" className="text-xs font-medium text-foreground">
                                Código corto
                            </Label>
                            <Input
                                id="edit-course-shortCode"
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value.toUpperCase())}
                                placeholder="10A"
                                maxLength={12}
                                className="font-mono uppercase"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="edit-course-shift" className="text-xs font-medium text-foreground">
                                Jornada escolar
                            </Label>
                            <Select value={shift} onValueChange={setShift}>
                                <SelectTrigger id="edit-course-shift" className="">
                                    <SelectValue placeholder="Selecciona jornada" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Mañana" className="text-sm">Mañana</SelectItem>
                                    <SelectItem value="Tarde" className="text-sm">Tarde</SelectItem>
                                    <SelectItem value="Única" className="text-sm">Jornada Única</SelectItem>
                                    <SelectItem value="Completa" className="text-sm">Completa</SelectItem>
                                    <SelectItem value="Nocturna" className="text-sm">Nocturna</SelectItem>
                                    <SelectItem value="Sabatina" className="text-sm">Fin de semana / Sabatina</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-course-capacity" className="text-xs font-medium text-foreground">
                                Cupo máximo
                            </Label>
                            <Input
                                id="edit-course-capacity"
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
                            <Label htmlFor="edit-course-classroom" className="text-xs font-medium text-foreground">
                                Salón / Aula (opcional)
                            </Label>
                            <Input
                                id="edit-course-classroom"
                                value={classroom}
                                onChange={(e) => setClassroom(e.target.value)}
                                placeholder="Ej. Salón 204 - Bloque B"
                                className=""
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="edit-course-director" className="text-xs font-medium text-foreground">
                                Director de curso (opcional)
                            </Label>
                            <Select value={directorTeacherId} onValueChange={setDirectorTeacherId}>
                                <SelectTrigger id="edit-course-director" className="">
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

                    <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5 bg-muted/20">
                        <div className="space-y-0.5">
                            <Label htmlFor="edit-course-active" className="text-sm font-medium text-foreground cursor-pointer">
                                Curso activo
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                Permite asignar clases, horarios y matricular estudiantes.
                            </p>
                        </div>
                        <Switch
                            id="edit-course-active"
                            checked={isActive}
                            onCheckedChange={setIsActive}
                        />
                    </div>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={updateCourseMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={updateCourseMutation.isPending}
                            className="gap-1.5"
                        >
                            {updateCourseMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                            <span>Guardar cambios</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
