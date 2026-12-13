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
import { useUpdateAcademicGrade } from "@/hooks/academic/use-academic-hierarchy"
import { AcademicGrade, EducationalStage } from "@/types/academic-hierarchy"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"

interface GradeEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    grade: AcademicGrade | null
    coursesCount?: number
    onSuccess?: (updatedGrade: AcademicGrade) => void
    onDeleted?: (gradeId: string) => void
}

export function GradeEditDialog({
    open,
    onOpenChange,
    grade,
    onSuccess,
}: GradeEditDialogProps) {
    const updateGradeMutation = useUpdateAcademicGrade()

    const [name, setName] = useState("")
    const [shortCode, setShortCode] = useState("")
    const [stage, setStage] = useState<EducationalStage>("Primary")
    const [order, setOrder] = useState<number>(1)
    const [description, setDescription] = useState("")

    useEffect(() => {
        if (grade) {
            setName(grade.name || "")
            setShortCode(grade.shortCode || "")
            const initialStage: EducationalStage =
                grade.stage === "Preschool" ? "EarlyChildhood" :
                grade.stage === "Middle" ? "HighSchool" :
                (grade.stage || "Primary")
            setStage(initialStage)
            setOrder(typeof grade.order === "number" ? grade.order : 1)
            setDescription(grade.description || "")
        }
    }, [grade])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!grade?.id) return

        if (!name.trim()) {
            sileo.error({
                title: "Campo requerido",
                description: "El nombre del grado no puede estar vacío.",
                fill: "black",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        try {
            const updated = await updateGradeMutation.mutateAsync({
                gradeId: grade.id,
                payload: {
                    name: name.trim(),
                    shortCode: shortCode.trim() || undefined,
                    stage,
                    order: Math.max(0, Number(order) || 0),
                    description: description.trim() || undefined,
                    isActive: grade.isActive !== false,
                },
            })

            onSuccess?.(updated)
            onOpenChange(false)
        } catch {
            // Manejado en el hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md w-full rounded-lg bg-card">
                <DialogHeader>
                    <DialogTitle className="text-base font-semibold">
                        Editar grado {grade?.name ? `· ${grade.name}` : ""}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                        Modifica los datos curriculares de este grado escolar.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-1">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                            Nivel educativo <span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={stage}
                            onValueChange={(val: EducationalStage) => setStage(val)}
                        >
                            <SelectTrigger className="">
                                <SelectValue placeholder="Selecciona un nivel" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="EarlyChildhood" className="text-xs">
                                    Preescolar
                                </SelectItem>
                                <SelectItem value="Primary" className="text-xs">
                                    Básica Primaria
                                </SelectItem>
                                <SelectItem value="Secondary" className="text-xs">
                                    Básica Secundaria
                                </SelectItem>
                                <SelectItem value="HighSchool" className="text-xs">
                                    Educación Media
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                            Nombre del grado <span className="text-destructive">*</span>
                        </Label>
                        <Input
                            placeholder="Ej. Primero, Sexto, Décimo..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className=""
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Código corto</Label>
                            <Input
                                placeholder="Ej. 1°, 6°, TR..."
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value)}
                                className="font-mono"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Orden secuencial</Label>
                            <Input
                                type="number"
                                min={0}
                                max={50}
                                value={order}
                                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                                className="font-mono"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Descripción (opcional)</Label>
                        <Input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Breve descripción o propósitos del grado"
                            className=""
                        />
                    </div>

                    <DialogFooter className="gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs h-8"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={updateGradeMutation.isPending}
                            className="text-xs h-8 font-medium"
                        >
                            {updateGradeMutation.isPending ? (
                                <>
                                    <Loader2 className="size-3.5 animate-spin mr-1.5" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar cambios"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
