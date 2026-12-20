"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Spinner } from "@workspace/ui/components/spinner"
import { Textarea } from "@workspace/ui/components/textarea"
import { NAME_MAX } from "@/lib/grading-template"

/** Lo que se va a guardar, para mostrarlo antes de confirmar. */
export interface SaveScaleSummary {
    minGrade: number
    maxGrade: number
    passingGrade: number
    decimals: number
    levels: Array<{ name: string; from: number; to: number; colorHex: string }>
}

export interface SaveScaleDialogProps {
    /** Escala que se guarda; si no llega, solo se muestra el texto. */
    summary?: SaveScaleSummary
    open: boolean
    onOpenChange: (open: boolean) => void
    pending?: boolean
    /** Devuelve un texto si el servidor rechaza el nombre (por ejemplo, ya existe). */
    onSubmit: (values: { name: string; description: string | null }) => Promise<string | void>
}

/** Guardar la escala y los niveles de la clase como una escala del espacio, para usarla en otras clases. */
export function SaveScaleDialog({ open, onOpenChange, pending, onSubmit, summary }: SaveScaleDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && <SaveScaleForm summary={summary} pending={pending} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function SaveScaleForm({ summary, pending, onSubmit, onCancel }: { summary?: SaveScaleSummary; pending?: boolean; onSubmit: SaveScaleDialogProps["onSubmit"]; onCancel: () => void }) {
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [touched, setTouched] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)
    const trimmed = name.trim()
    const localError = trimmed.length === 0 ? "Escribe un nombre." : trimmed.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : null
    const error = serverError ?? (touched ? localError : null)

    async function save() {
        setTouched(true)
        if (localError) return
        const message = await onSubmit({ name: trimmed, description: description.trim() || null })
        if (message) setServerError(message)
    }

    return (
        <DialogContent className="gap-0 p-0 sm:max-w-md" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Guardar como escala de valoración</DialogTitle>
                <DialogDescription>Guardamos esta escala en tu espacio de trabajo para usarla en otras clases. Esta clase no cambia.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
                {summary && <ScaleSummary summary={summary} />}
                <div className="space-y-2">
                    <Label htmlFor="save-scale-name">Nombre</Label>
                    <Input id="save-scale-name" value={name} aria-invalid={Boolean(error)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                    {error && <FieldError>{error}</FieldError>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="save-scale-desc">Descripción (opcional)</Label>
                    <Textarea id="save-scale-desc" rows={2} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <p className="text-xs text-muted-foreground">Después la encuentras en Configuración, en el espacio de trabajo, en Escalas de valoración.</p>
            </div>
            <DialogFooter className="mx-0 mb-0 border-t border-border px-6 py-4">
                <Button variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button disabled={pending} onClick={save}>
                    {pending && <Spinner />}
                    Guardar escala
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}

function ScaleSummary({ summary }: { summary: SaveScaleSummary }) {
    const fmt = (n: number) => n.toFixed(summary.decimals)
    return (
        <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Se va a guardar</p>
            <p className="text-sm text-foreground">
                Rango {fmt(summary.minGrade)} a {fmt(summary.maxGrade)} · aprueba con {fmt(summary.passingGrade)}
            </p>
            <ul className="space-y-1">
                {summary.levels.map((level) => (
                    <li key={level.name} className="flex items-center gap-2 text-sm text-foreground">
                        <span className="size-2.5 shrink-0 rounded-lg" style={{ backgroundColor: level.colorHex }} aria-hidden />
                        <span className="min-w-0 flex-1 truncate">{level.name}</span>
                        <span className="text-muted-foreground">
                            {fmt(level.from)} — {fmt(level.to)}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
