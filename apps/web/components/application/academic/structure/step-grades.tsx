"use client"

import { X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { STAGES, addGrade, type DraftArea, type DraftGrade } from "@/lib/academic-structure/plan"
import { AddInline } from "./add-inline"

interface StepGradesProps {
    grades: DraftGrade[]
    areas: DraftArea[]
    onChange: (patch: { grades: DraftGrade[]; areas?: DraftArea[] }) => void
}

export function StepGrades({ grades, areas, onChange }: StepGradesProps) {
    const include = (keys: string[], included: boolean) =>
        onChange({ grades: grades.map((g) => (keys.includes(g.key) ? { ...g, included } : g)) })

    return (
        <div className="space-y-4">
            {STAGES.map((stage) => {
                const own = grades.filter((g) => g.stage === stage.value)
                const chosen = own.filter((g) => g.included).length
                return (
                    <section key={stage.value} className="rounded-lg border border-border bg-card p-4">
                        <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium text-foreground">
                            <Checkbox
                                checked={chosen > 0 && chosen === own.length ? true : chosen > 0 ? "indeterminate" : false}
                                disabled={own.length === 0}
                                onCheckedChange={(checked) => include(own.map((g) => g.key), checked === true)}
                            />
                            {stage.label}
                            {chosen > 0 && (
                                <span className="font-normal text-muted-foreground">
                                    {chosen} de {own.length}
                                </span>
                            )}
                        </label>
                        <div className="mt-3 flex flex-wrap items-center gap-2 pl-7">
                            {own.map((g) => (
                                <span key={g.key} className="flex items-center rounded-lg border border-border">
                                    <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-foreground">
                                        <Checkbox checked={g.included} onCheckedChange={(checked) => include([g.key], checked === true)} />
                                        {g.name}
                                    </label>
                                    {g.isCustom && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label={`Quitar ${g.name}`}
                                            onClick={() => onChange({ grades: grades.filter((x) => x.key !== g.key) })}
                                        >
                                            <X className="size-3.5" />
                                        </Button>
                                    )}
                                </span>
                            ))}
                            <AddInline
                                label="Otro grado"
                                placeholder="Nombre del grado"
                                maxLength={100}
                                onAdd={(name) => onChange(addGrade(grades, areas, stage.value, name))}
                            />
                        </div>
                    </section>
                )
            })}
        </div>
    )
}
