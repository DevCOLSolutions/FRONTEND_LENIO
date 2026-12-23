"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { NAME_MAX, formatWeight, structureId, structureSummary, structureUsage, type EvaluationStructureTemplate } from "@/lib/evaluation-structure"
import { NodeDialogHeader, nodeDialogClass } from "./node-dialog-parts"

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
        <DialogContent
            className={`${nodeDialogClass} h-[36rem] max-h-[calc(100svh-2rem)] sm:max-w-lg`}
            // El foco va a la ventana: en el (?) abriría la ayuda sola
            onOpenAutoFocus={(e) => {
                e.preventDefault()
                ;(e.currentTarget as HTMLElement).focus()
            }}
        >
            <NodeDialogHeader
                tag="Estructura de evaluación"
                title="Usar una estructura guardada"
                help={`Copiamos los ejes, instrumentos, actividades y pesos a ${periodName || "este periodo"}. La escala de valoración es la de la clase y la estructura guardada no cambia.`}
            />

            <div className="min-h-0 flex-1 overflow-y-auto px-2">
                {isLoading ? (
                    <div className="space-y-3" aria-busy="true" aria-label="Cargando estructuras">
                        <Skeleton className="h-16 rounded-lg" />
                        <Skeleton className="h-16 rounded-lg" />
                    </div>
                ) : templates.length === 0 ? (
                    <EmptyState compact className="border-0 bg-transparent" title="Aún no tienes estructuras guardadas" description="Guarda la estructura de una clase como plantilla y la encuentras aquí." />
                ) : (
                    <ul className="divide-y divide-border" role="radiogroup" aria-label="Estructuras guardadas">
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
                                            "flex w-full items-start gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            isSelected && "bg-muted"
                                        )}
                                    >
                                        <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border", isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                                            {isSelected && <Check className="size-3" />}
                                        </span>
                                        <span className="min-w-0 flex-1 space-y-1">
                                            <span className="block text-sm font-medium break-words text-foreground">{template.name}</span>
                                            <span className="block text-xs text-muted-foreground">
                                                {structureSummary(template)}
                                                {template.usedByCount !== undefined && ` · ${structureUsage(template.usedByCount)}`}
                                            </span>
                                            {roots.length > 0 && (
                                                <span className="block text-xs break-words text-muted-foreground">{roots.map((n) => `${n.name} ${formatWeight(n.weightPercentage)}`).join(" · ")}</span>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>

            {templates.length > 0 && (
                <div className="space-y-2 px-2">
                    <Label htmlFor="use-structure-name">Nombre de la estructura de la clase</Label>
                    <Input id="use-structure-name" className="h-10 text-sm" value={name} aria-invalid={Boolean(selected && nameError)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                    {selected && nameError && <FieldError>{nameError}</FieldError>}
                </div>
            )}

            <DialogFooter>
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
