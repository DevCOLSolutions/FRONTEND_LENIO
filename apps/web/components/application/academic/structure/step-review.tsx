"use client"

import type { ReactNode } from "react"
import { Button } from "@workspace/ui/components/button"
import { confirmedCourses } from "@/lib/academic-structure/courses"
import type { StructureDraft } from "@/lib/academic-structure/draft"
import { STAGES, chosenGrades, confirmedAreas } from "@/lib/academic-structure/plan"
import { scaleLevels } from "@/lib/academic-structure/scale"
import { formatDateRange } from "@/lib/dateFormat"

export function StepReview({ draft, onEdit }: { draft: StructureDraft; onEdit: (step: number) => void }) {
    const grades = chosenGrades(draft.grades)
    const areas = confirmedAreas(draft.areas, draft.grades)
    const courses = confirmedCourses(draft.courses, grades)
    const subjects = areas.reduce((sum, a) => sum + a.subjects.length, 0)

    return (
        <div className="divide-y divide-border rounded-lg border border-border bg-card">
            <Section title={`Año lectivo ${draft.year.name}`} onEdit={() => onEdit(0)}>
                <p>{formatDateRange(draft.year.startDate, draft.year.endDate)}</p>
                <p>{draft.year.periods.map((p) => `${p.name} (${p.weight.replace(".", ",")} %)`).join(" · ")}</p>
                <p>Si tu colegio no tiene un año activo, este quedará activo.</p>
            </Section>
            <Section title={`Grados: ${grades.length}`} onEdit={() => onEdit(1)}>
                {STAGES.map((s) => ({ ...s, own: grades.filter((g) => g.stage === s.value) }))
                    .filter((s) => s.own.length > 0)
                    .map((s) => (
                        <p key={s.value}>
                            {s.label}: {s.own.map((g) => g.name).join(", ")}
                        </p>
                    ))}
            </Section>
            <Section title={`Plan de estudios: ${areas.length} áreas y ${subjects} asignaturas`} onEdit={() => onEdit(2)}>
                {areas.map((a) => (
                    <p key={a.name}>
                        <span className="text-foreground">{a.name}:</span> {a.subjects.map((s) => s.name).join(", ")}
                    </p>
                ))}
            </Section>
            <Section title={`Cursos: ${courses.length}`} onEdit={() => onEdit(3)}>
                <p>{courses.map((c) => c.name).join(" · ")}</p>
            </Section>
            <Section title="Escala de valoración" onEdit={() => onEdit(4)}>
                <p>
                    {scaleLevels(draft.scale)
                        .map((l) => (l.range ? `${l.name}: ${l.range}` : l.name))
                        .join(" · ")}
                </p>
            </Section>
        </div>
    )
}

function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
    return (
        <section className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0 space-y-1 text-sm break-words text-muted-foreground">
                <h2 className="font-medium text-foreground">{title}</h2>
                {children}
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onEdit}>
                Cambiar
            </Button>
        </section>
    )
}
