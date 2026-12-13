"use client"

import React, { useMemo } from "react"
import { WizardFormState } from "../types"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import {
    BookOpen,
    Award,
    Edit3,
    CheckCircle2,
} from "lucide-react"

interface StepReviewProps {
    formData: WizardFormState
    onJumpToStep: (step: number) => void
}

export function StepReview({ formData, onJumpToStep }: StepReviewProps) {
    const { data: curriculum } = useCurriculum()

    // Resolver nombres legibles
    const selectedGrade = useMemo(() => {
        return curriculum?.gradeLevels?.find((g) => g.id === formData.gradeLevelId)
    }, [curriculum?.gradeLevels, formData.gradeLevelId])

    const selectedArea = useMemo(() => {
        return curriculum?.areas?.find((a) => a.id === formData.areaId)
    }, [curriculum?.areas, formData.areaId])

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
    const colorHex = selectedColor?.hex || "#3E8B76"

    const evaluationTypeLabel =
        formData.evaluationType === "quantitative"
            ? "Cuantitativa (Numérica)"
            : formData.evaluationType === "qualitative"
                ? "Cualitativa (Descriptiva)"
                : "Mixta (Numérica + Desempeño)"

    return (
        <div className="space-y-4 max-w-4xl mx-auto">
            {/* Header del Paso */}
            <div className="space-y-1">

                <h2 className="font-heading text-xl font-medium tracking-tight">
                    La configuración de tu clase está lista
                </h2>
                <p className="text-sm text-muted-foreground max-w-2xl">
                    Revisala antes de continuar.
                </p>
            </div>

            {/* Hero Card de Identidad Visual */}
            <div
                className="p-6 rounded-lg border
                     relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{
                    backgroundImage: `linear-gradient(to right, transparent, ${colorHex})`,
                }}
            >
                <div className="flex items-center gap-4.5 z-10">
                    <div
                        className="size-16 rounded-lg flex items-center justify-center shrink-0 shadow-lg"
                        style={{ backgroundColor: colorHex }}
                    >
                        <div className="bg-card rounded-lg size-11 flex items-center justify-center text-2xl shadow-xs text-foreground">
                            <WorkspaceIcon iconId={formData.iconId} size={26} />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center gap-2">

                            <span className="text-xs  !text-foreground font-medium">
                                Año lectivo <b>{formData.academicYear}
                                </b>
                            </span>
                        </div>
                        <h3 className="text-xl sm:text-2xl font-medium  tracking-tight">
                            {formData.name}
                        </h3>
                        <p className="text-xs flex items-center gap-2 flex-wrap">
                            <span className="font-semibold ">
                                {selectedArea?.name || "Área"}
                            </span>
                            <span>•</span>
                            <span className="">
                                {selectedSubject?.name || "Asignatura"}
                            </span>
                            <span>•</span>
                            <span>Grado {selectedGrade?.name || "Por definir"}</span>
                            {formData.courseIdentifier.trim() && (
                                <>
                                    <span>•</span>
                                    <span className="">
                                        Grupo: {formData.courseIdentifier.trim()}
                                    </span>
                                </>
                            )}
                        </p>
                    </div>
                </div>


            </div>

            {/* Grid de Secciones de Resumen */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Información Básica */}
                <div className="p-5 rounded-lg border border-border bg-card shadow-xs flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-border">
                            <div className="flex items-center gap-2">
                                <BookOpen className="size-4 text-muted-foreground" />
                                <h4 className="text-sm font-medium text-foreground ">
                                    Información básica
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => onJumpToStep(1)}
                                className="text-xs text-muted-foreground font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                            >
                                <Edit3 className="size-3" />
                            </button>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex flex-col py-1 border-b border-border">
                                <span className="text-muted-foreground">Área:</span>
                                <span className="font-semibold text-foreground ">
                                    {selectedArea?.name || "Sin definir"}
                                </span>
                            </div>
                            <div className="flex flex-col py-1 border-b border-border">
                                <span className="text-muted-foreground">Asignatura:</span>
                                <span className="font-semibold text-foreground ">
                                    {selectedSubject?.name || "Sin definir"}
                                </span>
                            </div>
                            <div className="flex flex-col py-1 border-b border-border">
                                <span className="text-muted-foreground">Grado:</span>
                                <span className="font-semibold text-foreground">
                                    {selectedGrade?.name || "Sin definir"}
                                </span>
                            </div>
                            <div className="flex flex-col py-1">
                                <span className="text-muted-foreground">Grupo / Curso:</span>
                                <span className="font-semibold text-foreground ">
                                    {formData.courseIdentifier.trim() || "No especificado"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Evaluación y Niveles */}
                <div className="p-5 rounded-lg border border-border bg-card shadow-xs flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-border">
                            <div className="flex items-center gap-2">
                                <Award className="size-4 text-muted-foreground" />
                                <h4 className="text-sm font-medium text-foreground">
                                    Evaluación y Niveles
                                </h4>
                            </div>
                            <button
                                type="button"
                                onClick={() => onJumpToStep(2)}
                                className="text-xs text-muted-foreground font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                            >
                                <Edit3 className="size-3" />
                            </button>
                        </div>

                        <div className="space-y-2 text-xs">
                            <div className="flex-col flex py-0.5">
                                <span className="text-muted-foreground">Modelo:</span>
                                <span className="font-semibold text-foreground">
                                    {evaluationTypeLabel}
                                </span>
                            </div>
                            <div className="flex-col flex py-0.5">
                                <span className="text-muted-foreground">Escala:</span>
                                <span className="font-semibold text-foreground">
                                    {formData.minGrade.toFixed(formData.decimalPlaces ?? 1)} a {formData.maxGrade.toFixed(formData.decimalPlaces ?? 1)} (Aprob: {formData.passingGrade.toFixed(formData.decimalPlaces ?? 1)})
                                </span>
                            </div>
                            <div className="flex flex-col py-0.5">
                                <span className="text-muted-foreground">Aproximación:</span>
                                <span className="font-semibold text-foreground">
                                    {formData.roundingMethod === "truncate"
                                        ? "No aproximar (truncar)"
                                        : "Aproximar (redondeo estándar)"}
                                </span>
                            </div>

                            <div className="pt-1.5 border-t border-border">
                                <span className="text-xs text-muted-foreground font-medium block mb-1">
                                    Escala de valoración:
                                </span>
                                <div className="flex flex-wrap gap-1">
                                    {formData.performanceLevels.map((lvl) => (
                                        <span
                                            key={lvl.id}
                                            className="text-xs font-bold px-1.5 py-0.5 rounded flex items-center gap-1 bg-muted/50 text-foreground"
                                        >
                                            <span
                                                className="size-1.5 rounded-full"
                                                style={{ backgroundColor: lvl.colorHex }}
                                            />
                                            {lvl.name} ({lvl.minGrade.toFixed(formData.decimalPlaces ?? 1)}-{lvl.maxGrade.toFixed(formData.decimalPlaces ?? 1)})
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Banner de Garantía "Nunca un lienzo en blanco" */}
            <div className="p-4 rounded-lg !bg-primary !text-primary-foreground  flex items-center gap-3">
                <CheckCircle2 className="size-5 text-primary-foreground  shrink-0" />
                <p className="text-xs text-primary-foreground">
                    Todo listo: Al crear la clase, Lenio configurará tus carpetas de recursos y el libro de notas. Los periodos académicos podrás crearlos y organizarlos después desde la clase.
                </p>
            </div>
        </div>
    )
}
