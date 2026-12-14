"use client"

import React, { useMemo } from "react"
import { Award, BookOpen, CalendarRange, Pencil } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent, CardHeader, CardTitle, CardAction } from "@workspace/ui/components/card"
import { WizardFormState } from "../types"
import { StepHeader } from "../step-header"
import { parseWeight, totalWeight, round2 } from "../periods-utils"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"

interface StepReviewProps {
    formData: WizardFormState
    onJumpToStep: (step: number) => void
}

function SummaryItem({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-0.5 border-b border-border py-2 last:border-b-0">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="text-sm font-medium text-foreground">{children}</span>
        </div>
    )
}

function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <CardAction>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
                <Pencil className="size-4" />
            </Button>
        </CardAction>
    )
}

export function StepReview({ formData, onJumpToStep }: StepReviewProps) {
    const { data: curriculum } = useCurriculum()

    const selectedGrade = useMemo(
        () => curriculum?.gradeLevels?.find((g) => g.id === formData.gradeLevelId),
        [curriculum?.gradeLevels, formData.gradeLevelId]
    )

    const selectedArea = useMemo(
        () => curriculum?.areas?.find((a) => a.id === formData.areaId),
        [curriculum?.areas, formData.areaId]
    )

    const selectedSubject = useMemo(() => {
        if (!curriculum?.areas) return null
        for (const area of curriculum.areas) {
            const found = area.subjects.find((s) => s.id === formData.subjectId)
            if (found) return found
        }
        return null
    }, [curriculum?.areas, formData.subjectId])

    const selectedColor = useMemo(
        () => lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0],
        [formData.paletteId]
    )

    const decimals = formData.decimalPlaces ?? 1
    const evaluationTypeLabel =
        formData.evaluationType === "quantitative"
            ? "Cuantitativa (numérica)"
            : formData.evaluationType === "qualitative"
                ? "Cualitativa (descriptiva)"
                : "Mixta (numérica + desempeño)"

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <StepHeader title="La configuración de tu clase está lista" description="Revísala antes de crear la clase." />

            {/* Identidad visual */}
            <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
                <div
                    className="flex size-14 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: selectedColor?.hex }}
                >
                    <div className="flex size-10 items-center justify-center rounded-lg bg-card text-foreground">
                        <WorkspaceIcon iconId={formData.iconId} size={22} />
                    </div>
                </div>
                <div className="min-w-0 space-y-0.5">
                    <p className="text-xs text-muted-foreground">Año lectivo {formData.academicYear}</p>
                    <h3 className="truncate text-lg font-semibold text-foreground">{formData.name}</h3>
                    <p className="text-sm text-muted-foreground">
                        {[
                            selectedArea?.name || "Área",
                            selectedSubject?.name || "Asignatura",
                            `Grado ${selectedGrade?.name || "por definir"}`,
                            formData.courseIdentifier.trim() && `Grupo ${formData.courseIdentifier.trim()}`,
                        ]
                            .filter(Boolean)
                            .join(" · ")}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm font-medium">
                            <BookOpen className="size-4 text-muted-foreground" />
                            Información básica
                        </CardTitle>
                        <EditButton label="Editar información básica" onClick={() => onJumpToStep(1)} />
                    </CardHeader>
                    <CardContent>
                        <SummaryItem label="Área">{selectedArea?.name || "Sin definir"}</SummaryItem>
                        <SummaryItem label="Asignatura">{selectedSubject?.name || "Sin definir"}</SummaryItem>
                        <SummaryItem label="Grado">{selectedGrade?.name || "Sin definir"}</SummaryItem>
                        <SummaryItem label="Grupo / curso">{formData.courseIdentifier.trim() || "No especificado"}</SummaryItem>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm font-medium">
                            <CalendarRange className="size-4 text-muted-foreground" />
                            Periodos
                        </CardTitle>
                        <EditButton label="Editar periodos" onClick={() => onJumpToStep(2)} />
                    </CardHeader>
                    <CardContent>
                        {formData.periods.map((period) => (
                            <SummaryItem key={period.id} label={`${round2(parseWeight(period.weightPercentage) ?? 0)}%`}>
                                {period.name.trim()}
                            </SummaryItem>
                        ))}
                        <div className="pt-2">
                            <Badge variant="outline">Total {round2(totalWeight(formData.periods))}%</Badge>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-sm font-medium">
                            <Award className="size-4 text-muted-foreground" />
                            Evaluación y niveles
                        </CardTitle>
                        <EditButton label="Editar evaluación" onClick={() => onJumpToStep(3)} />
                    </CardHeader>
                    <CardContent>
                        <SummaryItem label="Modelo">{evaluationTypeLabel}</SummaryItem>
                        {formData.evaluationType === "quantitative" && (
                            <SummaryItem label="Escala">
                                {formData.minGrade.toFixed(decimals)} a {formData.maxGrade.toFixed(decimals)} (aprueba con{" "}
                                {formData.passingGrade.toFixed(decimals)})
                            </SummaryItem>
                        )}
                        <SummaryItem label="Aproximación">
                            {formData.roundingMethod === "truncate" ? "No aproximar (truncar)" : "Aproximar (redondeo estándar)"}
                        </SummaryItem>
                        <div className="flex flex-wrap gap-1.5 pt-2">
                            {formData.performanceLevels.map((lvl) => (
                                <Badge key={lvl.id} variant="outline" className="gap-1.5">
                                    <span className="size-2 rounded-lg" style={{ backgroundColor: lvl.colorHex }} aria-hidden />
                                    {formData.evaluationType === "quantitative"
                                        ? `${lvl.name} (${lvl.minGrade.toFixed(decimals)}-${lvl.maxGrade.toFixed(decimals)})`
                                        : lvl.name}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <p className="text-sm text-muted-foreground">
                Al crear la clase, Lenio configurará tus carpetas de recursos y el libro de notas con los periodos que definiste.
            </p>
        </div>
    )
}
