"use client"

import { Plus, X } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { cn } from "@workspace/ui/lib/utils"
import type { DraftArea, DraftGrade, DraftSubject } from "@/lib/academic-structure/plan"
import { AddInline } from "./add-inline"

interface PlanAreaProps {
    area: DraftArea
    /** Los grados del colegio donde aplica esta área. */
    grades: DraftGrade[]
    onChange: (area: DraftArea) => void
}

/** «6°» si el grado tiene número; si no, su nombre: «Jardín». */
const gradeLabel = (g: DraftGrade) => (g.shortCode && /\d/.test(g.shortCode) ? g.shortCode : g.name)

export function PlanArea({ area, grades, onChange }: PlanAreaProps) {
    const inGrades = (s: DraftSubject) => grades.filter((g) => s.gradeKeys.includes(g.key))
    const chosen = area.subjects.filter((s) => inGrades(s).length > 0)
    const available = area.subjects.filter((s) => inGrades(s).length === 0)

    const setSubject = (id: string, gradeKeys: string[]) =>
        onChange({ ...area, subjects: area.subjects.map((s) => (s.id === id ? { ...s, gradeKeys } : s)) })
    const without = (s: DraftSubject) => s.gradeKeys.filter((k) => !grades.some((g) => g.key === k))
    const addToGrades = (s: DraftSubject) => {
        const suggested = grades.filter((g) => s.suggested.includes(g.stage))
        setSubject(s.id, [...without(s), ...(suggested.length > 0 ? suggested : grades).map((g) => g.key)])
    }
    const toggle = (s: DraftSubject, key: string) =>
        setSubject(s.id, s.gradeKeys.includes(key) ? s.gradeKeys.filter((k) => k !== key) : [...s.gradeKeys, key])

    return (
        <section className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-3">
                {!area.isBasic && (
                    <Checkbox
                        checked={area.included}
                        aria-label={`Incluir ${area.name}`}
                        onCheckedChange={(checked) => onChange({ ...area, included: checked === true })}
                    />
                )}
                <h3 className="min-w-0 text-sm font-medium break-words text-foreground">{area.name}</h3>
                {area.isBasic && <Badge variant="secondary">Básica</Badge>}
            </div>

            {area.included && (
                <>
                    <ul className="space-y-2">
                        {chosen.map((s) => (
                            <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                <span className="w-full text-sm break-words text-foreground sm:w-56">{s.name}</span>
                                <span className="flex flex-1 flex-wrap gap-1">
                                    {grades.map((g) => {
                                        const on = s.gradeKeys.includes(g.key)
                                        return (
                                            <Button
                                                key={g.key}
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                aria-pressed={on}
                                                aria-label={`${s.name} en ${g.name}`}
                                                onClick={() => toggle(s, g.key)}
                                                className={cn("h-7 px-2 text-xs", on ? "border-primary bg-accent" : "text-muted-foreground")}
                                            >
                                                {gradeLabel(g)}
                                            </Button>
                                        )
                                    })}
                                </span>
                                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar ${s.name}`} onClick={() => setSubject(s.id, without(s))}>
                                    <X className="size-3.5" />
                                </Button>
                            </li>
                        ))}
                        {chosen.length === 0 && <li className="text-sm text-muted-foreground">Agrega al menos una asignatura.</li>}
                    </ul>
                    <div className="flex flex-wrap items-center gap-1 border-t border-border pt-3">
                        {available.map((s) => (
                            <Button key={s.id} type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => addToGrades(s)}>
                                <Plus className="size-3.5" />
                                {s.name}
                            </Button>
                        ))}
                        <AddInline
                            label="Otra asignatura"
                            placeholder="Nombre de la asignatura"
                            maxLength={150}
                            onAdd={(name) =>
                                onChange({
                                    ...area,
                                    subjects: [
                                        ...area.subjects,
                                        { id: crypto.randomUUID(), name, code: null, suggested: [], gradeKeys: grades.map((g) => g.key) },
                                    ],
                                })
                            }
                        />
                    </div>
                </>
            )}
        </section>
    )
}
