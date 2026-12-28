"use client"

import { STAGES, areaGrades, missingBasicAreas, type DraftArea, type DraftGrade } from "@/lib/academic-structure/plan"
import { AddInline } from "./add-inline"
import { PlanArea } from "./plan-area"

interface StepPlanProps {
    areas: DraftArea[]
    grades: DraftGrade[]
    onChange: (areas: DraftArea[]) => void
}

export function StepPlan({ areas, grades, onChange }: StepPlanProps) {
    const missing = missingBasicAreas(areas, grades)

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Las áreas básicas son las que pide la Ley 115 de 1994. En preescolar son las dimensiones del Decreto 2247 de 1997. Toca un grado para
                quitar o poner la asignatura en él.
            </p>
            {areas.map((area) => {
                const own = areaGrades(area, grades)
                return own.length === 0 ? null : (
                    <PlanArea key={area.id} area={area} grades={own} onChange={(next) => onChange(areas.map((a) => (a.id === area.id ? next : a)))} />
                )
            })}
            <AddInline
                label="Agregar un área propia"
                placeholder="Nombre del área"
                maxLength={150}
                onAdd={(name) =>
                    onChange([
                        ...areas,
                        { id: crypto.randomUUID(), name, code: null, isBasic: false, stages: STAGES.map((s) => s.value), included: true, subjects: [] },
                    ])
                }
            />
            {missing.length > 0 && (
                <div role="status" className="rounded-lg border border-warning/30 bg-warning-subtle p-4 text-sm text-foreground">
                    <p className="font-medium">Faltan áreas básicas. Puedes seguir, pero revísalo:</p>
                    <ul className="mt-1 list-disc pl-5">
                        {missing.map((m) => (
                            <li key={m.area}>
                                {m.area}: {m.grades.join(", ")}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
