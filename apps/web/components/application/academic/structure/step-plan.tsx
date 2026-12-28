"use client"

import { addArea, chosenLevels, levelSummary, missingBasicAreas, type DraftArea, type DraftGrade } from "@/lib/academic-structure/plan"
import type { SchoolStage } from "@/types/academic-structure"
import { AddInline } from "./add-inline"
import { LevelSections } from "./level-sections"
import { PlanArea } from "./plan-area"

interface StepPlanProps {
    areas: DraftArea[]
    grades: DraftGrade[]
    onChange: (areas: DraftArea[]) => void
}

/** Lo que pide la norma en cada nivel, dicho donde se necesita. */
const LAW: Record<SchoolStage, string> = {
    EarlyChildhood: "Las dimensiones del desarrollo son las del Decreto 2247 de 1997.",
    Primary: "Las áreas son las obligatorias de la Ley 115 de 1994.",
    Secondary: "Las áreas son las obligatorias de la Ley 115 de 1994.",
    HighSchool: "Las áreas son las obligatorias de la Ley 115 de 1994, más ciencias económicas, políticas y filosofía.",
}

export function StepPlan({ areas, grades, onChange }: StepPlanProps) {
    const levels = chosenLevels(grades)

    return (
        <LevelSections
            initial={levels[0]?.value}
            sections={levels.map((level) => {
                const missing = missingBasicAreas(areas, level.grades)
                const own = areas.filter((a) => a.stages.includes(level.value) && (a.included || !a.isBasic))
                return {
                    value: level.value,
                    label: level.label,
                    summary: levelSummary(areas, level.grades),
                    alert: missing.length > 0 ? "Por revisar" : undefined,
                    content: (
                        <>
                            <p className="pt-3 text-xs text-muted-foreground">{LAW[level.value]} El reparto por grado es una sugerencia.</p>
                            {missing.length > 0 && (
                                <p role="status" className="mt-3 rounded-lg border border-warning/30 bg-warning-subtle px-3 py-2 text-sm text-foreground">
                                    Faltan áreas obligatorias. Puedes seguir, pero revísalo:{" "}
                                    {missing.map((m) => `${m.area} (${m.grades.join(", ")})`).join("; ")}.
                                </p>
                            )}
                            <ul className="divide-y divide-border">
                                {own.map((area) => (
                                    <PlanArea
                                        key={area.id}
                                        area={area}
                                        stage={level.value}
                                        grades={level.grades}
                                        onChange={(next) => onChange(areas.map((a) => (a.id === area.id ? { ...next, included: true } : a)))}
                                        onRemove={
                                            area.isBasic
                                                ? undefined
                                                : () => onChange(areas.map((a) => (a.id === area.id ? { ...a, stages: a.stages.filter((s) => s !== level.value) } : a)))
                                        }
                                    />
                                ))}
                            </ul>
                            <AddInline
                                label="Agregar un área propia"
                                placeholder="Nombre del área"
                                maxLength={150}
                                onAdd={(name) => onChange(addArea(areas, name, level.value))}
                            />
                        </>
                    ),
                }
            })}
        />
    )
}
