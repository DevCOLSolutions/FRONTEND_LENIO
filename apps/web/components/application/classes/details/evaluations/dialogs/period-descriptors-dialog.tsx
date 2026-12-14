"use client"

import React, { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { usePeriodDescriptors, useSavePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { PerformanceDescriptorDto, PerformanceLevelDto } from "@/types/gradebook"
import { sileo } from "sileo"
import { Check, ChevronDown, Save } from "lucide-react"

interface PeriodDescriptorsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    performanceLevels?: PerformanceLevelDto[]
}

export function PeriodDescriptorsDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName,
    performanceLevels = [],
}: PeriodDescriptorsDialogProps) {
    const { data: remoteDescriptors, isLoading } = usePeriodDescriptors(classId, open ? periodId : null)
    const saveDescriptors = useSavePeriodDescriptors(classId, periodId)

    const [descriptors, setDescriptors] = useState<PerformanceDescriptorDto[]>([])
    // Nivel abierto: uno a la vez. Al terminar de escribir el juicio de un nivel se abre el siguiente pendiente.
    const [openLevel, setOpenLevel] = useState<string | null>(null)
    const isComplete = (d: PerformanceDescriptorDto) => Boolean(d.descriptorText?.trim())

    // Parte de lo guardado en el periodo; si aún no hay nada, un descriptor vacío por cada nivel de la escala de la clase
    useEffect(() => {
        if (!open) return

        const initial: PerformanceDescriptorDto[] =
            remoteDescriptors && remoteDescriptors.length > 0
                ? remoteDescriptors
                : performanceLevels.map((level) => ({ levelName: level.name, descriptorText: "", recommendations: "" }))
        setDescriptors(initial)
        setOpenLevel((initial.find((d) => !d.descriptorText?.trim()) ?? initial[0])?.levelName ?? null)
    }, [open, remoteDescriptors, performanceLevels])

    /** Al terminar un juicio valorativo, pasa al siguiente nivel que falte por completar. */
    const handleJudgmentBlur = (index: number) => {
        const current = descriptors[index]
        if (!current || !isComplete(current) || openLevel !== current.levelName) return
        const next = descriptors.find((d, i) => i > index && !isComplete(d))
        if (next) setOpenLevel(next.levelName)
    }

    const handleTextChange = (index: number, field: "descriptorText" | "recommendations", value: string) => {
        setDescriptors((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
    }

    const handleSave = async () => {
        if (!periodId || periodId === "all") {
            sileo.error({
                title: "Periodo inválido",
                description: "Debes seleccionar un periodo académico específico para guardar sus descriptores.",
            })
            return
        }

        try {
            await saveDescriptors.mutateAsync({ descriptors })
            sileo.success({
                title: "Descriptores guardados",
                description: periodName ? `Se actualizaron los descriptores de ${periodName}.` : "Se actualizaron los descriptores del periodo.",
            })
            onOpenChange(false)
        } catch (err: unknown) {
            sileo.error({
                title: "No se pudieron guardar los descriptores",
                description: err instanceof Error ? err.message : "Intenta nuevamente.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <DialogHeader className="border-b border-border p-6 pb-4">
                    <DialogTitle className="flex flex-wrap items-center gap-2">
                        Descriptores de desempeño
                        {periodName && <Badge variant="outline">{periodName}</Badge>}
                    </DialogTitle>
                    <DialogDescription>
                        Escribe el juicio valorativo que se asigna a cada estudiante según su nivel de desempeño en este periodo.
                        {descriptors.length > 0 &&
                            ` Completos: ${descriptors.filter(isComplete).length} de ${descriptors.length}.`}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                    {isLoading ? (
                        <div className="space-y-4">
                            {[0, 1, 2].map((i) => (
                                <Skeleton key={i} className="h-40 rounded-lg" />
                            ))}
                        </div>
                    ) : descriptors.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border p-8 text-center">
                            <p className="text-sm font-medium text-foreground">Esta clase no tiene niveles de desempeño</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Define la escala de valoración de la clase para poder escribir un descriptor por nivel.
                            </p>
                        </div>
                    ) : (
                        descriptors.map((descriptor, index) => {
                            const level = performanceLevels.find((l) => l.name.toLowerCase() === descriptor.levelName.toLowerCase())
                            return (
                                <Collapsible
                                    key={descriptor.levelName}
                                    open={openLevel === descriptor.levelName}
                                    onOpenChange={(isOpen) => setOpenLevel(isOpen ? descriptor.levelName : null)}
                                    className="rounded-lg border border-border"
                                >
                                    <CollapsibleTrigger className="flex w-full items-center gap-2 px-4 py-3 text-left">
                                        {level?.colorHex && (
                                            <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: level.colorHex }} />
                                        )}
                                        <span className="text-sm font-medium text-foreground">{descriptor.levelName}</span>
                                        {level && (
                                            <span className="text-xs text-muted-foreground">
                                                {level.minScore} – {level.maxScore}
                                            </span>
                                        )}
                                        <span className="ml-auto flex items-center gap-3">
                                            {isComplete(descriptor) ? (
                                                <span className="flex items-center gap-1 text-xs text-success">
                                                    <Check className="size-3.5" />
                                                    Completo
                                                </span>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">Pendiente</span>
                                            )}
                                            <ChevronDown
                                                className={`size-4 text-muted-foreground transition-transform ${openLevel === descriptor.levelName ? "rotate-180" : ""}`}
                                            />
                                        </span>
                                    </CollapsibleTrigger>

                                    <CollapsibleContent className="space-y-4 border-t border-border p-4">
                                        <div className="space-y-2">
                                            <Label htmlFor={`descriptor-${index}`}>Juicio valorativo</Label>
                                            <Textarea
                                                id={`descriptor-${index}`}
                                                value={descriptor.descriptorText || ""}
                                                onChange={(e) => handleTextChange(index, "descriptorText", e.target.value)}
                                                onBlur={() => handleJudgmentBlur(index)}
                                                placeholder="Qué logró el estudiante en este nivel de desempeño"
                                                className="min-h-20 resize-y text-sm"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor={`recommendations-${index}`}>
                                                Recomendaciones <span className="font-normal text-muted-foreground">(opcional)</span>
                                            </Label>
                                            <Textarea
                                                id={`recommendations-${index}`}
                                                value={descriptor.recommendations || ""}
                                                onChange={(e) => handleTextChange(index, "recommendations", e.target.value)}
                                                placeholder="Acciones de refuerzo o mejora sugeridas"
                                                className="min-h-16 resize-y text-sm"
                                            />
                                        </div>
                                    </CollapsibleContent>
                                </Collapsible>
                            )
                        })
                    )}
                </div>

                <DialogFooter className="mx-0 mb-0 gap-2 border-t border-border px-6 py-4">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSave}
                        disabled={saveDescriptors.isPending || isLoading || descriptors.length === 0}
                    >
                        <Save className="size-4" />
                        {saveDescriptors.isPending ? "Guardando…" : "Guardar descriptores"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
