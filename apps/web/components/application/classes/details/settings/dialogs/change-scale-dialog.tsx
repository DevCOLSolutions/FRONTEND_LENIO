"use client"

import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { ScaleSummary } from "@/components/application/settings/workspace/scale-summary"
import { templateKey } from "@/components/application/settings/workspace/grading-systems-list"
import type { GradingTemplateDto } from "@/types/gradebook"

export interface ChangeScaleDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    templates: GradingTemplateDto[]
    isLoading?: boolean
    /** Id de la escala de la que parte la clase hoy, para marcarla. */
    currentId?: string | null
    pending?: boolean
    onConfirm: (templateId: string) => void
}

/** Elegir otra escala de valoración guardada para la clase. Alto fijo: la lista se desplaza dentro. */
export function ChangeScaleDialog({ open, onOpenChange, templates, isLoading, currentId, pending, onConfirm }: ChangeScaleDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && <ChangeScaleBody templates={templates} isLoading={isLoading} currentId={currentId} pending={pending} onConfirm={onConfirm} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function ChangeScaleBody({ templates, isLoading, currentId, pending, onConfirm, onCancel }: Omit<ChangeScaleDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
    const [selected, setSelected] = useState<string | null>(null)

    return (
        <DialogContent className="flex h-[32rem] max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Cambiar la escala de valoración</DialogTitle>
                <DialogDescription>
                    La clase toma la escala y los niveles de desempeño de la que elijas. Sus periodos y su estructura de evaluación no cambian. Las notas ya puestas no se convierten a la nueva escala.
                </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
                {isLoading ? (
                    <div className="space-y-3" aria-busy="true" aria-label="Cargando escalas de valoración">
                        <Skeleton className="h-16 rounded-lg" />
                        <Skeleton className="h-16 rounded-lg" />
                    </div>
                ) : templates.length === 0 ? (
                    <EmptyState compact className="border-0 bg-transparent" title="Aún no tienes escalas de valoración guardadas" description="Crea una en Configuración, Espacio, Preferencias académicas." />
                ) : (
                    <ul className="space-y-2" role="radiogroup" aria-label="Escalas de valoración">
                        {templates.map((template) => {
                            const id = templateKey(template)
                            const isSelected = selected === id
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
                                        <ScaleSummary template={template} />
                                        {id === currentId && <span className="text-xs text-muted-foreground">La de esta clase</span>}
                                        {isSelected && <Check className="size-4 shrink-0 text-primary" />}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>

            <DialogFooter className="mx-0 mb-0 border-t border-border px-6 py-4">
                <Button variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button disabled={!selected || pending} onClick={() => selected && onConfirm(selected)}>
                    {pending && <Spinner />}
                    Usar esta escala
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}
