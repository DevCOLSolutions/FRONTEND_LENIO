"use client"

import { toCourseCapacity } from "@/lib/academic/course-capacity"
import React, { useState, useEffect } from "react"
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Loader2, Trash2 } from "lucide-react"
import { CourseGroup } from "@/types/academic-hierarchy"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useUpdateCourseGroup, useDeleteCourseGroup } from "@/hooks/academic/use-academic-hierarchy"
import { sileo } from "sileo"

export interface CourseEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    course: CourseGroup | null
    onSuccess?: (updated: CourseGroup) => void
    onDeleted?: (deletedId: string) => void
}

export function CourseEditDialog({
    open,
    onOpenChange,
    course,
    onSuccess,
    onDeleted,
}: CourseEditDialogProps) {
    const { data: members = [] } = useWorkspaceMembers()
    const updateCourseMutation = useUpdateCourseGroup()
    const deleteCourseMutation = useDeleteCourseGroup()

    const [name, setName] = useState("")
    const [shortCode, setShortCode] = useState("")
    const [shift, setShift] = useState("Mañana")
    const [classroom, setClassroom] = useState("")
    const [directorTeacherId, setDirectorTeacherId] = useState("none")
    const [capacity, setCapacity] = useState("")
    const [isActive, setIsActive] = useState(true)

    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
    const [permanentDelete, setPermanentDelete] = useState(false)

    useEffect(() => {
        if (course) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Precarga el formulario con los datos del curso cuando se abre el diálogo
            setName(course.name || "")
            setShortCode(course.shortCode || "")
            setShift(course.shift || "Mañana")
            setClassroom(course.classroom || "")
            setDirectorTeacherId(course.directorTeacherId || "none")
            setCapacity(course.capacity ? String(course.capacity) : "")
            setIsActive(course.isActive !== false)
            setIsConfirmingDelete(false)
            setPermanentDelete(false)
        }
    }, [course, open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!course?.id) return

        if (!name.trim()) {
            sileo.error({
                title: "Campo requerido",
                description: "El nombre del curso es obligatorio.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        try {
            const updated = await updateCourseMutation.mutateAsync({
                courseId: course.id,
                payload: {
                    name: name.trim(),
                    shortCode: shortCode.trim() || null,
                    shift: shift || "Mañana",
                    classroom: classroom.trim() || null,
                    directorTeacherId: directorTeacherId && directorTeacherId !== "none" ? directorTeacherId : null,
                    capacity: toCourseCapacity(capacity),
                    isActive,
                },
            })
            onSuccess?.(updated || { ...course, name, shortCode, shift, classroom, capacity: toCourseCapacity(capacity) ?? undefined, isActive })
            onOpenChange(false)
        } catch {
            // Error manejado en hook
        }
    }

    const handleDelete = async () => {
        if (!course?.id) return

        try {
            await deleteCourseMutation.mutateAsync({
                courseId: course.id,
                permanent: permanentDelete,
            })
            onDeleted?.(course.id)
            onOpenChange(false)
        } catch {
            // Error manejado en hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md ">
                <DialogHeader>
                    <DialogTitle className="">
                        Editar curso
                    </DialogTitle>
                    <DialogDescription className="">
                        Modifica los datos del curso escolar, aula asignada y cupos disponibles.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">
                                Nombre del curso <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej: 10°-A"
                                className=""
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Código corto<span className="text-destructive">*</span></Label>
                            <Input
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value)}
                                placeholder="Ej: 10A"
                                className="uppercase font-mono"
                            />
                        </div>

                        <div className="space-y-1.5 ">
                            <Label className="text-xs font-medium">Estado</Label>
                            <Select
                                value={isActive ? "active" : "inactive"}
                                onValueChange={(v) => setIsActive(v === "active")}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active" className="text-xs">Activo</SelectItem>
                                    <SelectItem value="inactive" className="text-xs">Inactivo</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Aula</Label>
                            <Input
                                value={classroom}
                                onChange={(e) => setClassroom(e.target.value)}
                                placeholder="Ej: Aula 102"
                                className=""
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Director de curso</Label>
                            <Select value={directorTeacherId} onValueChange={setDirectorTeacherId}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Sin asignar" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none" className="text-xs">Sin asignar</SelectItem>
                                    {members.map((m) => (
                                        <SelectItem key={m.userId} value={m.userId} className="text-xs">
                                            {m.fullName || m.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Sección de eliminación */}
                    <div className="flex justify-end">
                        {isConfirmingDelete ? (
                            <div className="p-2.5 rounded-lg border border-destructive/30 bg-destructive/5 space-y-2">
                                <p className="text-xs text-destructive font-medium">
                                    ¿Confirmas que deseas retirar este curso?
                                </p>
                                <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-muted-foreground hover:text-foreground">
                                    <input
                                        type="checkbox"
                                        checked={permanentDelete}
                                        onChange={(e) => setPermanentDelete(e.target.checked)}
                                        className="rounded border-border text-primary focus:ring-ring"
                                    />
                                    <span>Eliminación permanente (solo si no tiene estudiantes matriculados)</span>
                                </label>
                                <div className="flex items-center gap-2 pt-1">
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        disabled={deleteCourseMutation.isPending}
                                        onClick={handleDelete}
                                        className="text-xs h-7 px-2.5 gap-1"
                                    >
                                        {deleteCourseMutation.isPending && (
                                            <Loader2 className="size-3 animate-spin" />
                                        )}
                                        <span>Confirmar</span>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsConfirmingDelete(false)}
                                        className="text-xs h-7 px-2.5"
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsConfirmingDelete(true)}
                                className="text-xs text-muted-foreground hover:text-destructive h-7 px-2 gap-1.5"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Eliminar curso</span>
                            </Button>
                        )}
                    </div>

                    <DialogFooter className="">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={updateCourseMutation.isPending}
                            className="text-xs gap-1.5"
                        >
                            {updateCourseMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Guardar cambios</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
