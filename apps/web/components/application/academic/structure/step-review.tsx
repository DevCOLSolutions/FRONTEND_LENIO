"use client"

import type { ReactNode } from "react"
import { Button } from "@workspace/ui/components/button"
import { ScaleVisualizer } from "@/components/application/modals/new-class/scale-visualizer"
import { confirmedCourses } from "@/lib/academic-structure/courses"
import { classesCount, type StructureDraft } from "@/lib/academic-structure/draft"
import { chosenGrades, chosenLevels, confirmedAreas, gradeLabel, levelSummary } from "@/lib/academic-structure/plan"
import { formatDateRange } from "@/lib/dateFormat"
import { LevelSections } from "./level-sections"

export function StepReview({ draft, onEdit }: { draft: StructureDraft; onEdit: (step: number) => void }) {
    const grades = chosenGrades(draft.grades)
    const levels = chosenLevels(draft.grades)
    const courses = confirmedCourses(draft.courses, grades)

    return (
        <div className="divide-y divide-border rounded-lg border border-border bg-card">
            <Section title={`Año lectivo ${draft.year.name}`} onEdit={() => onEdit(0)}>
                <p>{formatDateRange(draft.year.startDate, draft.year.endDate)}</p>
                <p>{draft.year.periods.map((p) => `${p.name} (${p.weight.replace(".", ",")} %)`).join(" · ")}</p>
            </Section>
            <Section title={`Grados: ${grades.length}`} onEdit={() => onEdit(1)}>
                {levels.map((l) => (
                    <p key={l.value}>
                        {l.label}: {l.grades.map(gradeLabel).join(", ")}
                    </p>
                ))}
            </Section>
            <Section title="Plan de estudios" onEdit={() => onEdit(2)}>
                <LevelSections
                    sections={levels.map((l) => ({
                        value: l.value,
                        label: l.label,
                        summary: levelSummary(draft.areas, l.grades),
                        content: (
                            <ul className="space-y-1.5 pt-3">
                                {confirmedAreas(draft.areas, l.grades).map((a) => (
                                    <li key={a.name}>
                                        <span className="text-foreground">{a.name}:</span>{" "}
                                        {a.subjects
                                            .map((s) =>
                                                s.gradeKeys.length === l.grades.length
                                                    ? s.name
                                                    : `${s.name} (${l.grades.filter((g) => s.gradeKeys.includes(g.key)).map(gradeLabel).join(", ")})`
                                            )
                                            .join(", ")}
                                    </li>
                                ))}
                            </ul>
                        ),
                    }))}
                />
            </Section>
            <Section title={`Cursos: ${courses.length}`} onEdit={() => onEdit(3)}>
                {levels.map((l) => (
                    <p key={l.value}>
                        {l.label}: {confirmedCourses(draft.courses, l.grades).map((c) => c.name).join(" · ")}
                    </p>
                ))}
            </Section>
            <Section title={`Clases: ${classesCount(draft)}`}>
                <p>Una por cada asignatura de cada curso, con estos periodos y esta escala. Quedan sin docente: los asignas después en Académico.</p>
            </Section>
            <Section title="Escala de valoración" onEdit={() => onEdit(4)}>
                <ScaleVisualizer bare {...draft.scale} />
            </Section>
        </div>
    )
}

function Section({ title, onEdit, children }: { title: string; onEdit?: () => void; children: ReactNode }) {
    return (
        <section className="space-y-2 p-4 text-sm break-words text-muted-foreground">
            <div className="flex items-center justify-between gap-4">
                <h2 className="font-medium text-foreground">{title}</h2>
                {onEdit && (
                    <Button type="button" variant="outline" size="sm" onClick={onEdit}>
                        Cambiar
                    </Button>
                )}
            </div>
            {children}
        </section>
    )
}
