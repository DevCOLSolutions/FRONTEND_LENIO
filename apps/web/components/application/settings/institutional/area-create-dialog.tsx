"use client"

import React, { useState, useEffect } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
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
import { useCreateArea } from "@/hooks/curriculum/use-curriculum"
import { AreaItem, CreateAreaPayload } from "@/types/curriculum"
import { sileo } from "sileo"

interface AreaCreateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    existingAreas: AreaItem[]
    onAreaCreated?: (newArea: AreaItem) => void
}

export function AreaCreateDialog({
    open,
    onOpenChange,
    existingAreas,
    onAreaCreated,
}: AreaCreateDialogProps) {
    const createAreaMutation = useCreateArea()

    const [areaFormCode, setAreaFormCode] = useState("")
    const [areaFormName, setAreaFormName] = useState("")
    const [areaFormDescription, setAreaFormDescription] = useState("")
    const [areaFormIsRequired, setAreaFormIsRequired] = useState(true)

    useEffect(() => {
        if (open) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Reset del formulario de nueva área al abrir el modal
            setAreaFormCode("")
            setAreaFormName("")
            setAreaFormDescription("")
            setAreaFormIsRequired(true)
        }
    }, [open])

    async function handleSaveCreateArea(e: React.FormEvent) {
        e.preventDefault()
        if (!areaFormName.trim()) return

        const codeVal = areaFormCode.trim() ? areaFormCode.trim().toUpperCase() : null
        const descVal = areaFormDescription.trim() ? areaFormDescription.trim() : null
        const nextOrder =
            existingAreas.length > 0
                ? Math.max(...existingAreas.map((a) => a.order ?? 0)) + 1
                : 1

        const payload: CreateAreaPayload = {
            name: areaFormName.trim(),
            order: nextOrder,
            code: codeVal,
            description: descVal,
            isRequired: areaFormIsRequired,
        }

        try {
            const createdArea = await createAreaMutation.mutateAsync(payload)
            if (createdArea) {
                onAreaCreated?.(createdArea)
            }
            onOpenChange(false)
            sileo.success({
                title: "Área registrada",
                description: `El área "${payload.name}" ha sido agregada exitosamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch {
            sileo.error({
                title: "Error al registrar área",
                description: "No se pudo crear el área curricular. Inténtalo de nuevo.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl rounded-lg">
                <DialogHeader>
                    <DialogTitle>Nueva área curricular</DialogTitle>
                    <DialogDescription>
                        Registra una nueva área fundamental u optativa en el plan de estudios.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveCreateArea} className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Código<span className="text-destructive">*</span>
                            </Label>
                            <Input
                                value={areaFormCode}
                                onChange={(e) => setAreaFormCode(e.target.value)}
                                placeholder="Ej. MAT"
                                className="uppercase font-mono"
                            />
                        </div>
                        <div className="col-span-2 space-y-1.5">
                            <Label className="text-xs">
                                Nombre del área<span className="text-destructive">*</span>
                            </Label>
                            <Input
                                value={areaFormName}
                                onChange={(e) => setAreaFormName(e.target.value)}
                                placeholder="Ej. Matemáticas"
                                className=""
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs">Descripción</Label>
                        <Textarea
                            rows={3}
                            maxLength={500}
                            value={areaFormDescription}
                            onChange={(e) => setAreaFormDescription(e.target.value)}
                            placeholder="Ej. Qué trabaja el área y qué aprenden los estudiantes"
                            className=""
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs">
                            Carácter curricular<span className="text-destructive">*</span>
                        </Label>
                        <Select
                            value={areaFormIsRequired ? "Fundamental" : "Optativa"}
                            onValueChange={(v) => setAreaFormIsRequired(v === "Fundamental")}
                        >
                            <SelectTrigger className="">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Fundamental" className="text-xs">
                                    Fundamental (obligatoria por ley)
                                </SelectItem>
                                <SelectItem value="Optativa" className="text-xs">
                                    Optativa (área complementaria)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter>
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
                            disabled={!areaFormName.trim() || createAreaMutation.isPending}
                            className="text-xs"
                        >
                            {createAreaMutation.isPending ? (
                                <>
                                    <Loader2 className="mr-2 size-3.5 animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                "Guardar área"
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
