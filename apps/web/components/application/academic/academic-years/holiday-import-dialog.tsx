"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { useHolidaySuggestions, useImportHolidays } from "@/hooks/workspace/use-non-school-days"
import { formatPeriodDate } from "@/lib/current-period"

interface HolidayImportDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    academicYearId: string
}

export function HolidayImportDialog({ open, onOpenChange, academicYearId }: HolidayImportDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
                {open && <HolidayImportBody academicYearId={academicYearId} onClose={() => onOpenChange(false)} />}
            </DialogContent>
        </Dialog>
    )
}

function HolidayImportBody({ academicYearId, onClose }: { academicYearId: string; onClose: () => void }) {
    const { data: suggestions, isLoading, error } = useHolidaySuggestions(academicYearId, true)
    const importMutation = useImportHolidays()

    // Se parte de todos marcados; el docente quita los que su colegio no respeta y puede renombrarlos
    const [excluded, setExcluded] = useState<Set<string>>(new Set())
    const [names, setNames] = useState<Record<string, string>>({})

    const available = (suggestions ?? []).filter((s) => !s.alreadyLoaded)
    const selected = available.filter((s) => !excluded.has(s.date))
    const nameOf = (date: string, fallback: string) => names[date] ?? fallback
    const hasEmptyName = selected.some((s) => !nameOf(s.date, s.name).trim())

    const toggle = (date: string) =>
        setExcluded((prev) => {
            const next = new Set(prev)
            if (next.has(date)) next.delete(date)
            else next.add(date)
            return next
        })

    const handleImport = () => {
        importMutation.mutate(
            {
                academicYearId,
                days: selected.map((s) => ({ date: s.date, reason: nameOf(s.date, s.name).trim() })),
            },
            { onSuccess: onClose }
        )
    }

    return (
        <>
            <DialogHeader>
                <DialogTitle>Importar festivos nacionales</DialogTitle>
                <DialogDescription>
                    Estos son los festivos de tu país durante el año escolar. Quita los que tu colegio no respeta y
                    ajusta los nombres si hace falta. Luego podrás agregar recesos y jornadas propias.
                </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto">
                {isLoading ? (
                    <div className="space-y-2">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-10" />
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                        {error.message || "No se pudieron cargar los festivos."} Puedes agregar los días sin clase uno
                        por uno.
                    </div>
                ) : (suggestions ?? []).length === 0 ? (
                    <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">
                        No hay festivos nacionales dentro de este año escolar.
                    </div>
                ) : (
                    <div className="divide-y divide-border rounded-lg border border-border">
                        {(suggestions ?? []).map((s) => (
                            <div key={s.date} className="flex items-center gap-3 p-3">
                                <Checkbox
                                    checked={!s.alreadyLoaded && !excluded.has(s.date)}
                                    disabled={s.alreadyLoaded}
                                    onCheckedChange={() => toggle(s.date)}
                                    aria-label={`Importar ${s.name}`}
                                />
                                <span className="w-36 shrink-0 text-sm text-foreground">{formatPeriodDate(s.date)}</span>
                                {s.alreadyLoaded ? (
                                    <>
                                        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{s.name}</span>
                                        <Badge variant="secondary">Ya cargado</Badge>
                                    </>
                                ) : (
                                    <Input
                                        value={nameOf(s.date, s.name)}
                                        disabled={excluded.has(s.date)}
                                        maxLength={100}
                                        onChange={(e) => setNames((prev) => ({ ...prev, [s.date]: e.target.value }))}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancelar
                </Button>
                <Button
                    type="button"
                    disabled={selected.length === 0 || hasEmptyName || importMutation.isPending}
                    onClick={handleImport}
                >
                    {importMutation.isPending
                        ? "Importando…"
                        : `Importar ${selected.length} ${selected.length === 1 ? "día" : "días"}`}
                </Button>
            </DialogFooter>
        </>
    )
}
