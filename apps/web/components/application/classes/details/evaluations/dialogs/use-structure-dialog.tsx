"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { NAME_MAX, formatWeight, structureId, structureSummary, structureUsage, type EvaluationStructureTemplate } from "@/lib/evaluation-structure"

export interface UseStructureDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    templates: EvaluationStructureTemplate[]
    isLoading?: boolean
    /** Nombre con el que se propone la estructura de la clase. */
    defaultName: string
    periodName?: string
    pending?: boolean
    /** Devuelve un texto si el servidor rechaza el nombre (por ejemplo, ya existe). */
    onConfirm: (values: { templateId: string; name: string }) => Promise<string | void>
}

/** Elegir una estructura guardada del espacio para usarla en este periodo de la clase. Alto fijo: la lista se desplaza dentro. */
export function UseStructureDialog({ open, onOpenChange, ...rest }: UseStructureDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && <UseStructureBody {...rest} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function UseStructureBody({ templates, isLoading, defaultName, periodName, pending, onConfirm, onCancel }: Omit<UseStructureDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
    const [selected, setSelected] = useState<string | null>(null)
    const [name, setName] = useState(defaultName)
    const [serverError, setServerError] = useState<string | null>(null)
    const trimmed = name.trim()
    const nameError = serverError ?? (trimmed.length === 0 ? "Escribe un nombre." : trimmed.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : null)

    async function confirm() {
        if (!selected || nameError) return
        const message = await onConfirm({ templateId: selected, name: trimmed })
        if (message) setServerError(message)
    }

    return (
        <DialogContent className="flex h-[36rem] max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Usar una estructura guardada</DialogTitle>
                <DialogDescription>
                    Copiamos los ejes, instrumentos, actividades y pesos a {periodName ? `«${periodName}»` : "este periodo"}. La escala de valoración es la de la clase y la estructura guardada no cambia.
                </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
                {isLoading ? (
                    <div className="space-y-3" aria-busy="true" aria-label="Cargando estructuras">
                        <Skeleton className="h-16 rounded-lg" />
                        <Skeleton className="h-16 rounded-lg" />
                    </div>
                ) : templates.length === 0 ? (
                    <EmptyState compact className="border-0 bg-transparent" title="Aún no tienes estructuras guardadas" description="Guarda la estructura de una clase como plantilla y la encuentras aquí." />
                ) : (
                    <ul className="space-y-2" role="radiogroup" aria-label="Estructuras guardadas">
                        {templates.map((template) => {
                            const id = structureId(template)
                            const isSelected = selected === id
                            const roots = template.rootNodes ?? []
                            return (
                                <li key={id}>
                                    <button
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setSelected(id)}
                                        className={cn(
                                            "flex w-full items-center gap-3 rounded-lg border bg-card px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            isSelected ? "border-primary" : "border-border"
                                        )}
                                    >
                                        <div className="min-w-0 flex-1 space-y-1">
                                            <p className="truncate text-sm font-medium text-foreground">{template.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {structureSummary(template)}
                                                {template.usedByCount !== undefined && ` · ${structureUsage(template.usedByCount)}`}
                                            </p>
                                            {roots.length > 0 && (
                                                <p className="truncate text-xs text-muted-foreground">{roots.map((n) => `${n.name} ${formatWeight(n.weightPercentage)}`).join(" · ")}</p>
                                            )}
                                        </div>
                                        {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>

            {templates.length > 0 && (
                <div className="space-y-2 border-t border-border px-6 py-4">
                    <Label htmlFor="use-structure-name">Nombre de la estructura de la clase</Label>
                    <Input id="use-structure-name" value={name} aria-invalid={Boolean(selected && nameError)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                    {selected && nameError && <FieldError>{nameError}</FieldError>}
                </div>
            )}

            <DialogFooter className="border-t border-border px-6 py-4">
                <Button variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button disabled={!selected || Boolean(nameError) || pending} onClick={confirm}>
                    {pending && <Spinner />}
                    Usar esta estructura
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}
