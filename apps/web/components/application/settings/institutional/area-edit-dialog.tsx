"use client"

import React, { useState, useEffect } from "react"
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
import { AreaItem } from "@/types/curriculum"

interface AreaEditDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    area: AreaItem | null
    onSave: (updated: {
        code: string
        name: string
        description?: string
        isRequired: boolean
    }) => void
}

export function AreaEditDialog({
    open,
    onOpenChange,
    area,
    onSave,
}: AreaEditDialogProps) {
    const [areaFormCode, setAreaFormCode] = useState("")
    const [areaFormName, setAreaFormName] = useState("")
    const [areaFormDescription, setAreaFormDescription] = useState("")
    const [areaFormIsRequired, setAreaFormIsRequired] = useState(true)

    useEffect(() => {
        if (area) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- Precargar el formulario con los datos del área editada
            setAreaFormCode(area.code || "")
            setAreaFormName(area.name)
            setAreaFormDescription(area.description || "")
            setAreaFormIsRequired(area.isRequired)
        }
    }, [area, open])

    function handleSaveEditArea(e: React.FormEvent) {
        e.preventDefault()
        if (!area || !areaFormName.trim()) return

        const code =
            areaFormCode.trim().toUpperCase() ||
            areaFormName.trim().slice(0, 3).toUpperCase()

        onSave({
            code,
            name: areaFormName.trim(),
            description: areaFormDescription.trim() || undefined,
            isRequired: areaFormIsRequired,
        })
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Editar área curricular</DialogTitle>
                    <DialogDescription>
                        Modifica los datos del área curricular {area?.name ? `de ${area.name}` : ""}.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSaveEditArea} className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs">
                                Código<span className="text-destructive">*</span>
                            </Label>
                            <Input
                                value={areaFormCode}
                                onChange={(e) => setAreaFormCode(e.target.value)}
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
                                className=""
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs">Descripción</Label>
                        <Textarea
                            rows={4}
                            maxLength={500}
                            value={areaFormDescription}
                            onChange={(e) => setAreaFormDescription(e.target.value)}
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
                                    Fundamental (obligatoria)
                                </SelectItem>
                                <SelectItem value="Optativa" className="text-xs">
                                    Optativa (complementaria)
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
                        <Button type="submit" size="sm" className="text-xs">
                            Guardar cambios
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
