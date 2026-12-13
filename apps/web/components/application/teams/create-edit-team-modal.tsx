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
import { Textarea } from "@workspace/ui/components/textarea"
import { Users, Loader2, Check } from "lucide-react"
import { Team } from "@/types/team"
import { useCreateTeam, useUpdateTeam } from "@/hooks/teams/use-teams"
import { cn } from "@workspace/ui/lib/utils"

interface CreateEditTeamModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    teamToEdit?: Team | null
}

const COLOR_PRESETS = [
    { name: "Esmeralda", value: "#10B981" },
    { name: "Azul", value: "#3B82F6" },
    { name: "Índigo", value: "#6366F1" },
    { name: "Violeta", value: "#8B5CF6" },
    { name: "Ámbar", value: "#F59E0B" },
    { name: "Rosa", value: "#EC4899" },
    { name: "Cian", value: "#06B6D4" },
    { name: "Gris", value: "#64748B" },
]

export function CreateEditTeamModal({
    open,
    onOpenChange,
    teamToEdit,
}: CreateEditTeamModalProps) {
    const isEdit = !!teamToEdit
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [color, setColor] = useState("#10B981")
    const [errors, setErrors] = useState<Record<string, string>>({})

    const createMutation = useCreateTeam()
    const updateMutation = useUpdateTeam()

    const isPending = createMutation.isPending || updateMutation.isPending

    useEffect(() => {
        if (open) {
            if (teamToEdit) {
                // eslint-disable-next-line react-hooks/set-state-in-effect -- Inicializa el formulario con el equipo a editar al abrir el modal
                setName(teamToEdit.name || "")
                setDescription(teamToEdit.description || "")
                setColor(teamToEdit.color || "#10B981")
            } else {
                setName("")
                setDescription("")
                setColor("#10B981")
            }
            setErrors({})
        }
    }, [open, teamToEdit])

    const validate = () => {
        const errs: Record<string, string> = {}
        if (!name.trim()) {
            errs.name = "El nombre del equipo es obligatorio."
        } else if (name.trim().length > 100) {
            errs.name = "El nombre no puede superar los 100 caracteres."
        }
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!validate()) return

        try {
            if (isEdit && teamToEdit) {
                await updateMutation.mutateAsync({
                    teamId: teamToEdit.publicId,
                    payload: {
                        name: name.trim(),
                        description: description.trim() || undefined,
                        color,
                    },
                })
            } else {
                await createMutation.mutateAsync({
                    name: name.trim(),
                    description: description.trim() || undefined,
                    color,
                })
            }
            onOpenChange(false)
        } catch {
            // Manejado en el hook vía sileo
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md bg-white border border-border shadow-2xl p-6">
                <DialogHeader>
                    <div className="flex items-center gap-2 mb-1">
                        <div
                            className="size-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-xs"
                            style={{ backgroundColor: color }}
                        >
                            <Users className="size-4" />
                        </div>
                        <DialogTitle className="text-base font-semibold text-zinc-900">
                            {isEdit ? "Editar Equipo" : "Crear Nuevo Equipo"}
                        </DialogTitle>
                    </div>
                    <DialogDescription className="text-xs text-zinc-500">
                        {isEdit
                            ? "Actualiza los detalles y la apariencia del equipo colaborativo."
                            : "Define un grupo de trabajo o departamento docente para el espacio."}
                    </DialogDescription>
                </DialogHeader>

                <form id="team-form" onSubmit={handleSubmit} className="space-y-4 py-2">
                    <div className="space-y-1.5">
                        <Label htmlFor="team-name" className="text-xs font-semibold text-zinc-800">
                            Nombre del Equipo <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                            id="team-name"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value)
                                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }))
                            }}
                            placeholder="Ej: Departamento de Ciencias, Grado 5°"
                            maxLength={100}
                            className={cn("text-zinc-900 bg-white border-zinc-200", errors.name && "border-rose-500")}
                        />
                        {errors.name && (
                            <p className="text-[11px] text-rose-500 font-medium">{errors.name}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="team-desc" className="text-xs font-semibold text-zinc-800">
                            Descripción (Opcional)
                        </Label>
                        <Textarea
                            id="team-desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Objetivo o descripción de actividades del equipo..."
                            maxLength={300}
                            className="text-xs min-h-[70px] resize-none text-zinc-900 bg-white border-zinc-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-zinc-800">Color del Equipo</Label>
                        <div className="flex flex-wrap items-center gap-2">
                            {COLOR_PRESETS.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setColor(c.value)}
                                    className={cn(
                                        "size-7 rounded-full flex items-center justify-center transition-transform hover:scale-110",
                                        color === c.value && "ring-2 ring-offset-2 ring-primary scale-105"
                                    )}
                                    style={{ backgroundColor: c.value }}
                                    title={c.name}
                                >
                                    {color === c.value && <Check className="size-3 text-white stroke-[3]" />}
                                </button>
                            ))}
                        </div>
                    </div>
                </form>

                <DialogFooter className="gap-2 pt-2 border-t border-zinc-100">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isPending}
                        className="text-xs text-zinc-600 hover:text-zinc-900"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="team-form"
                        size="sm"
                        disabled={isPending}
                        className="text-xs gap-1.5"
                    >
                        {isPending && <Loader2 className="size-3.5 animate-spin" />}
                        <span>{isEdit ? "Guardar Cambios" : "Crear Equipo"}</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
