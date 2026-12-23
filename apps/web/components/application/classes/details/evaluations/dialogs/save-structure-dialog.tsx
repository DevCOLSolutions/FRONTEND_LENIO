"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Spinner } from "@workspace/ui/components/spinner"
import { NAME_MAX } from "@/lib/evaluation-structure"
import { NodeDialogHeader, nodeDialogClass } from "./node-dialog-parts"

export interface SaveStructureDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    defaultName: string
    pending?: boolean
    /** Devuelve un texto si el servidor rechaza el nombre (por ejemplo, ya existe). */
    onSubmit: (name: string) => Promise<string | void>
}

/** Guardar la estructura de este periodo como plantilla del espacio, sin calificaciones. */
export function SaveStructureDialog({ open, onOpenChange, defaultName, pending, onSubmit }: SaveStructureDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && <SaveStructureForm defaultName={defaultName} pending={pending} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function SaveStructureForm({ defaultName, pending, onSubmit, onCancel }: { defaultName: string; pending?: boolean; onSubmit: SaveStructureDialogProps["onSubmit"]; onCancel: () => void }) {
    const [name, setName] = useState(defaultName)
    const [touched, setTouched] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)
    const trimmed = name.trim()
    const localError = trimmed.length === 0 ? "Escribe un nombre." : trimmed.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : null
    const error = serverError ?? (touched ? localError : null)

    async function save() {
        setTouched(true)
        if (localError) return
        const message = await onSubmit(trimmed)
        if (message) setServerError(message)
    }

    return (
        <DialogContent className={`${nodeDialogClass} sm:max-w-md`}>
            <NodeDialogHeader
                tag="Estructura de evaluación"
                title="Guardar como plantilla"
                help="Guardamos los ejes, instrumentos, actividades y pesos de este periodo en tu espacio para usarlos en otras clases. No copiamos calificaciones ni estudiantes."
            />
            <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                    e.preventDefault()
                    save()
                }}
            >
                <div className="space-y-2 px-2">
                    <Label htmlFor="save-structure-name">Nombre</Label>
                    <Input id="save-structure-name" autoFocus className="h-10 text-sm" value={name} aria-invalid={Boolean(error)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                    {error && <FieldError>{error}</FieldError>}
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={pending}>
                        {pending && <Spinner />}
                        Guardar plantilla
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    )
}
