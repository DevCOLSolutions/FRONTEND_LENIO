"use client"

import React, { useState } from "react"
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
import { useQueryClient } from "@tanstack/react-query"
import { useCreateAcademicGrade } from "@/hooks/academic/use-academic-hierarchy"
import { EducationalStage, CreateAcademicGradePayload } from "@/types/academic-hierarchy"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"

interface GradeCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: (gradeName: string) => void
}

export function GradeCreateDialog({ open, onOpenChange, onSuccess }: GradeCreateDialogProps) {
    const queryClient = useQueryClient()
    const createGradeMutation = useCreateAcademicGrade()

    const [name, setName] = useState("")
    const [shortCode, setShortCode] = useState("")
    const [stage, setStage] = useState<EducationalStage>("Secondary")
    const [order, setOrder] = useState<string>("1")
    const [description, setDescription] = useState("")

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!name.trim()) {
            sileo.error({
                title: "Nombre requerido",
                description: "Por favor ingresa el nombre del grado académico.",
            })
            return
        }

        const payload: CreateAcademicGradePayload = {
            name: name.trim(),
            shortCode: shortCode.trim() || undefined,
            stage,
            order: Number(order) || 1,
            description: description.trim() || undefined,
        }

        try {
            await createGradeMutation.mutateAsync(payload)
            queryClient.invalidateQueries({ queryKey: ["academic-grades"] })
            queryClient.invalidateQueries({ queryKey: ["curriculum"] })
            onSuccess?.(payload.name)
            onOpenChange(false)
            // Reset form
            setName("")
            setShortCode("")
            setStage("Secondary")
            setOrder("1")
            setDescription("")
        } catch {
            // Error manejado en hook
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md ">
                <DialogHeader className="">
                    <div className="">

                        <div>
                            <DialogTitle className="">
                                Añadir Grado Académico
                            </DialogTitle>
                            <DialogDescription className="">
                                Crea un nuevo nivel o grado para la estructura institucional.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-3.5 py-2 ">
                    <div className="grid grid-cols-3 gap-2.5">
                        <div className="col-span-2 space-y-1.5">
                            <Label className="">Nombre del Grado <span className="text-destructive">*</span></Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej: Décimo, Séptimo, Transición"
                                className=""
                                autoFocus
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="">Código Corto</Label>
                            <Input
                                value={shortCode}
                                onChange={(e) => setShortCode(e.target.value)}
                                placeholder="Ej: 10°, 7°"
                                className=""
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1.5">
                            <Label className="">Nivel Educativo *</Label>
                            <Select value={stage} onValueChange={(val: EducationalStage) => setStage(val)}>
                                <SelectTrigger className="">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Preschool" className="text-xs">
                                        Preescolar
                                    </SelectItem>
                                    <SelectItem value="Primary" className="text-xs">
                                        Básica Primaria
                                    </SelectItem>
                                    <SelectItem value="Secondary" className="text-xs">
                                        Básica Secundaria
                                    </SelectItem>
                                    <SelectItem value="Middle" className="text-xs">
                                        Media
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="">Orden Secuencial *</Label>
                            <Input
                                type="number"
                                min={-5}
                                max={50}
                                value={order}
                                onChange={(e) => setOrder(e.target.value)}
                                placeholder="Ej: 1, 0, -1, -2"
                                className=""
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="">Descripción Curricular (Opcional)</Label>
                        <Input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Ej: Nivel de educación básica secundaria"
                            className=""
                        />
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
                            disabled={createGradeMutation.isPending || !name.trim()}
                            className="text-xs gap-1.5"
                        >
                            {createGradeMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Crear Grado</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
