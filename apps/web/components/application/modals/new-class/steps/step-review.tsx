"use client"

import React, { useMemo } from "react"
import { ClipboardList, Pencil } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { WizardFormState } from "../types"
import { StepHeader } from "../step-header"
import { WizardCard } from "../wizard-fields"
import { ClassStylePreview } from "./step-style"
import { round2, totalWeight } from "../periods-utils"

interface StepReviewProps {
    formData: WizardFormState
    onJumpToStep: (step: number) => void
}

function SummaryRow({ label, children, editLabel, onEdit }: { label: string; children: React.ReactNode; editLabel: string; onEdit: () => void }) {
    return (
        <div className="flex items-start justify-between gap-3 py-2">
            <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-muted-foreground">{label}</p>
                <div className="text-sm text-foreground">{children}</div>
            </div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={editLabel} title={editLabel} onClick={onEdit} className="shrink-0 text-muted-foreground">
                <Pencil className="size-4" />
            </Button>
        </div>
    )
}

/** Paso 6: el resumen de la clase en una sola tarjeta, con la tarjeta de la clase al lado. */
export function StepReview({ formData, onJumpToStep }: StepReviewProps) {
    const { data: curriculum } = useCurriculum()
    const { years } = useActiveAcademicYear()

    const selectedGrade = useMemo(() => curriculum?.gradeLevels?.find((g) => g.id === formData.gradeLevelId), [curriculum?.gradeLevels, formData.gradeLevelId])
    const selectedArea = useMemo(() => curriculum?.areas?.find((a) => a.id === formData.areaId), [curriculum?.areas, formData.areaId])
    const selectedSubject = useMemo(() => {
        for (const area of curriculum?.areas ?? []) {
            const found = area.subjects.find((s) => s.id === formData.subjectId)
            if (found) return found
        }
        return null
    }, [curriculum?.areas, formData.subjectId])
    const year = years.find((y) => y.id === formData.academicYearId)

    const decimals = formData.decimalPlaces ?? 1
    const periodsCount = formData.periods.length

    return (
        <div className="mx-auto max-w-4xl space-y-4">
            <StepHeader title="Revisa y crea tu clase" description="Si algo no está bien, edítalo con el lápiz." />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_14rem]">
                <div className="space-y-3">
                    <WizardCard title="Resumen" icon={ClipboardList}>
                        <div className="divide-y divide-border">
                            <SummaryRow label="Clase" editLabel="Editar el nombre" onEdit={() => onJumpToStep(2)}>
                                {formData.name}
                            </SummaryRow>
                            <SummaryRow label="Área y asignatura" editLabel="Editar los datos curriculares" onEdit={() => onJumpToStep(1)}>
                                {[selectedArea?.name, selectedSubject?.name].filter(Boolean).join(" · ") || "Sin definir"}
                            </SummaryRow>
                            <SummaryRow label="Grado y grupo" editLabel="Editar el grado y el grupo" onEdit={() => onJumpToStep(1)}>
                                {[selectedGrade?.name, formData.courseIdentifier.trim() && `Grupo ${formData.courseIdentifier.trim().toUpperCase()}`].filter(Boolean).join(" · ") || "Sin definir"}
                            </SummaryRow>
                            <SummaryRow label="Año escolar" editLabel="Editar el año escolar" onEdit={() => onJumpToStep(1)}>
                                {year?.name ?? formData.academicYear}
                            </SummaryRow>
                            <SummaryRow label="Periodos" editLabel="Editar los periodos" onEdit={() => onJumpToStep(3)}>
                                {periodsCount === 1 ? "1 periodo" : `${periodsCount} periodos`} · {round2(totalWeight(formData.periods))} %
                            </SummaryRow>
                            <SummaryRow label="Escala de valoración" editLabel="Editar la escala" onEdit={() => onJumpToStep(4)}>
                                {formData.minGrade.toFixed(decimals)} a {formData.maxGrade.toFixed(decimals)} · aprueba con {formData.passingGrade.toFixed(decimals)}
                                <span className="block text-xs text-muted-foreground">{formData.performanceLevels.map((l) => l.name).join(" · ")}</span>
                            </SummaryRow>
                        </div>
                    </WizardCard>

                    <p className="rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                        Al crear la clase, Lenio prepara sus carpetas de recursos y el cuaderno de calificaciones, con los periodos y la escala que elegiste.
                    </p>
                </div>

                <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">Así se verá en tu lista de clases</p>
                    <ClassStylePreview formData={formData} />
                    <Button type="button" variant="ghost" size="sm" onClick={() => onJumpToStep(5)} className="text-muted-foreground">
                        <Pencil className="size-3.5" />
                        Cambiar el estilo
                    </Button>
                </div>
            </div>
        </div>
    )
}
