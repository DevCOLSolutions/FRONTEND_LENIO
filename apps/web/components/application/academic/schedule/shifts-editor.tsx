"use client"

import { useState } from "react"
import { Loader2, Plus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { useSaveSchoolShifts } from "@/hooks/academic/use-school-shifts"
import { getApiErrorMessage } from "@/lib/api/translator"
import { moveStage, shiftsProblem, suggestedShift, toDraft, toDto, type SchoolShiftDto, type ShiftDraft } from "@/lib/academic/school-shifts"
import type { EducationalStage } from "@/types/academic-hierarchy"
import { ShiftCard } from "./shift-card"

interface ShiftsEditorProps {
    yearId: string
    saved: SchoolShiftDto[]
    /** Los niveles con cursos este año. */
    stages: EducationalStage[]
}

/** A qué horas y qué días estudia cada nivel. Con una sola jornada, vale para todos. */
export function ShiftsEditor({ yearId, saved, stages }: ShiftsEditorProps) {
    const save = useSaveSchoolShifts(yearId)
    const [draft, setDraft] = useState<ShiftDraft[] | null>(null)
    const initial = saved.length > 0 ? saved.map(toDraft) : [suggestedShift(stages)]
    const shown = draft ?? initial
    // Con una sola jornada no se eligen niveles: son todos.
    const shifts = shown.length === 1 ? [{ ...shown[0]!, stages }] : shown
    const problem = shiftsProblem(shifts, stages)
    const isNew = saved.length === 0
    const changed = isNew || JSON.stringify(shifts.map(toDto)) !== JSON.stringify(initial.map(toDto))

    const update = (index: number, next: ShiftDraft) => setDraft(shifts.map((s, i) => (i === index ? next : s)))

    const handleAdd = () => {
        const last = shifts[shifts.length - 1]!
        setDraft([...shifts, { ...last, name: `Jornada ${shifts.length + 1}`, stages: [] }])
    }

    const handleSave = async () => {
        try {
            await save.mutateAsync(shifts.map(toDto))
            setDraft(null)
            sileo.success({ title: "Jornada guardada", description: "La usaremos para armar los horarios de este año lectivo." })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la jornada", description: getApiErrorMessage(err) })
        }
    }

    return (
        <div className="space-y-4">
            {isNew && !draft && (
                <p className="text-sm text-muted-foreground">Te proponemos una jornada para empezar. Ajústala a la de tu colegio y guárdala.</p>
            )}
            {shifts.map((shift, i) => (
                <ShiftCard
                    key={i}
                    shift={shift}
                    stages={shifts.length > 1 ? stages : []}
                    disabled={save.isPending}
                    onChange={(next) => update(i, next)}
                    onToggleStage={(stage) => setDraft(moveStage(shifts, i, stage))}
                    onRemove={shifts.length > 1 ? () => setDraft(shifts.filter((_, x) => x !== i)) : undefined}
                />
            ))}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {stages.length > shifts.length && (
                    <Button type="button" variant="outline" onClick={handleAdd} disabled={save.isPending}>
                        <Plus className="size-4" />
                        Agregar otra jornada
                    </Button>
                )}
                <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
                    {problem ?? (changed && (draft || !isNew) ? "Tienes cambios sin guardar." : "")}
                </p>
                {draft && !save.isPending && (
                    <Button type="button" variant="outline" onClick={() => setDraft(null)}>
                        Descartar
                    </Button>
                )}
                <Button type="button" onClick={handleSave} disabled={Boolean(problem) || !changed || save.isPending}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar jornada
                </Button>
            </div>
        </div>
    )
}
