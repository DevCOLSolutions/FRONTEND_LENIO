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
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { usePeriodDescriptors, useSavePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { PerformanceDescriptorDto, PerformanceLevelDto } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { Award, Check, Plus } from "lucide-react"

interface PeriodDescriptorsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    performanceLevels?: PerformanceLevelDto[]
    /** Decimales con los que la clase escribe sus notas */
    decimalPlaces?: number
}

export function PeriodDescriptorsDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName,
    performanceLevels = [],
    decimalPlaces = 1,
}: PeriodDescriptorsDialogProps) {
    const { data: remoteDescriptors, isLoading } = usePeriodDescriptors(classId, open ? periodId : null)
    const saveDescriptors = useSavePeriodDescriptors(classId, periodId)

    const [descriptors, setDescriptors] = useState<PerformanceDescriptorDto[]>([])

    // Parte de lo guardado en el periodo; si aún no hay nada, un descriptor vacío por cada nivel de la escala de la clase
    useEffect(() => {
        if (!open) return

        const initial: PerformanceDescriptorDto[] =
            remoteDescriptors && remoteDescriptors.length > 0
                ? remoteDescriptors
                : performanceLevels.map((level) => ({ levelName: level.name, descriptorText: "", recommendations: "" }))
        setDescriptors(initial)
    }, [open, remoteDescriptors, performanceLevels])

    const handleTextChange = (index: number, field: "descriptorText" | "recommendations", value: string) => {
        setDescriptors((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
    }

    const handleSave = async () => {
        if (!periodId || periodId === "all") {
            notify.error("Elige un periodo", "Debes seleccionar un periodo académico específico para guardar sus descriptores.")
            return
        }

        try {
            await saveDescriptors.mutateAsync({ descriptors })
            notify.success("Guardamos los descriptores", periodName ? `Se actualizaron los descriptores de ${periodName}.` : "Se actualizaron los descriptores del periodo.", { icon: <Award className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err: unknown) {
            notify.error("No pudimos guardar los descriptores", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* Alto fijo: no salta mientras cargan los niveles */}
            <DialogContent className="flex h-[min(44rem,calc(100svh-2rem))] flex-col gap-4 overflow-hidden rounded-2xl bg-popover sm:max-w-xl">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    {periodName && <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{periodName}</span>}
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Descriptores de desempeño</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">Describe lo que un estudiante demuestra saber y saber hacer en cada nivel de desempeño.</DialogDescription>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-2 py-1">
                    {isLoading ? (
                        [0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-lg" />)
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
                            const hasRecommendation = Boolean(descriptor.recommendations?.trim())
                            return (
                                <div key={descriptor.levelName} className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        {level?.colorHex && <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: level.colorHex }} />}
                                        <Label htmlFor={`descriptor-${index}`} className="text-sm font-medium text-foreground">
                                            {descriptor.levelName}
                                        </Label>
                                        {level && (
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {level.minScore.toFixed(decimalPlaces)} – {level.maxScore.toFixed(decimalPlaces)}
                                            </span>
                                        )}
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <Button type="button" variant="ghost" size="sm" className="ml-auto h-7 gap-1.5 px-2 text-xs font-normal text-muted-foreground">
                                                    {hasRecommendation ? <Check className="size-3.5 text-primary" /> : <Plus className="size-3.5" />}
                                                    Recomendación
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent align="end" className="w-80 space-y-2 p-3">
                                                <Label htmlFor={`recommendations-${index}`} className="text-xs text-muted-foreground">
                                                    Para mejorar (opcional)
                                                </Label>
                                                <Textarea
                                                    id={`recommendations-${index}`}
                                                    value={descriptor.recommendations || ""}
                                                    onChange={(e) => handleTextChange(index, "recommendations", e.target.value)}
                                                    placeholder="Acciones de refuerzo sugeridas"
                                                    className="min-h-24 resize-none text-sm"
                                                />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                    <Textarea
                                        id={`descriptor-${index}`}
                                        value={descriptor.descriptorText || ""}
                                        onChange={(e) => handleTextChange(index, "descriptorText", e.target.value)}
                                        placeholder="Qué logró el estudiante en este nivel"
                                        className="min-h-16 resize-y text-sm"
                                    />
                                </div>
                            )
                        })
                    )}
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleSave} disabled={saveDescriptors.isPending || isLoading || descriptors.length === 0}>
                        {saveDescriptors.isPending ? "Guardando…" : "Guardar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
