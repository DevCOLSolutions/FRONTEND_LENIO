"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { DatePicker } from "@/components/ui/date-picker"
import { useCopySchoolYear } from "@/hooks/academic/use-school-classes"
import { copiedText, nextYearDraft } from "@/lib/academic/copy-school-year"
import { isValidSchoolYearRange } from "@/lib/academic/onboarding-school-year"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { AcademicYear } from "@/types/academic-year"

/** Prepara el año siguiente con la estructura de este. */
export function CopyYearDialog({ year, onClose }: { year: AcademicYear; onClose: () => void }) {
    const [draft, setDraft] = useState(() => nextYearDraft(year))
    const copy = useCopySchoolYear()
    const canSave = draft.name.trim() !== "" && isValidSchoolYearRange(draft.startDate, draft.endDate)

    const handleCopy = () =>
        copy.mutate(
            { sourceYearId: year.id, ...draft, name: draft.name.trim() },
            {
                onSuccess: (result) => {
                    sileo.success({ title: `Creamos el año lectivo ${result.yearName}`, description: copiedText(result) })
                    onClose()
                },
                onError: (err) => sileo.error({ title: "No pudimos copiar el año", description: getApiErrorMessage(err) }),
            }
        )

    return (
        <Dialog open onOpenChange={(open) => !open && !copy.isPending && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Copiar {year.name} a un año nuevo</DialogTitle>
                    <DialogDescription>
                        Copiamos los periodos, el plan de estudios, los cursos, las clases y cómo evalúa cada área. No copiamos estudiantes, notas, docentes ni directores de curso.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="copy-year-name">Nombre</Label>
                        <Input id="copy-year-name" value={draft.name} maxLength={100} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="copy-year-start">Inicio</Label>
                        <DatePicker id="copy-year-start" value={draft.startDate} onChange={(startDate) => setDraft({ ...draft, startDate })} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="copy-year-end">Cierre</Label>
                        <DatePicker id="copy-year-end" value={draft.endDate} onChange={(endDate) => setDraft({ ...draft, endDate })} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" disabled={copy.isPending} onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button disabled={!canSave || copy.isPending} onClick={handleCopy}>
                        {copy.isPending && <Loader2 className="size-4 animate-spin" />}
                        Copiar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
