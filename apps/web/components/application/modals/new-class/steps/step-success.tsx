"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import {
    ArrowRight,
    Award,
    Calendar,
    CalendarRange,
    CheckCircle2,
    GraduationCap,
    Loader2,
    Plus,
    UserPlus,
    X,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Card, CardContent } from "@workspace/ui/components/card"
import { Clase } from "@/types/classes"
import { WizardFormState } from "../types"
import { useWorkspaceStore } from "@/store/workspace-store"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { lenioPalette } from "@/lib/palette"
import { ConfettiCelebration } from "../confetti-celebration"

interface StepSuccessProps {
    createdClass: Clase | null
    formData: WizardFormState
    onReset: () => void
    onClose: () => void
}

export function StepSuccess({ createdClass, formData, onReset, onClose }: StepSuccessProps) {
    const router = useRouter()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceNanoId = activeWorkspace?.nanoId || activeWorkspace?.publicId || ""

    const selectedColor = lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0]
    const colorHex = createdClass?.colorHex || selectedColor?.hex

    const className = createdClass?.nombre || createdClass?.name || formData.name
    const [pendingAction, setPendingAction] = useState<"class" | "students" | null>(null)
    const decimals = formData.decimalPlaces ?? 1

    function goTo(action: "class" | "students") {
        if (pendingAction) return
        setPendingAction(action)
        const targetId = createdClass?.nanoId || createdClass?.id
        onClose()
        if (!workspaceNanoId) return
        if (targetId) {
            router.push(`/w/${workspaceNanoId}/classes/${targetId}${action === "students" ? "/students" : ""}`)
        } else {
            router.push(`/w/${workspaceNanoId}/classes`)
        }
    }

    const periodsCount = formData.periods.length

    return (
        <div className="relative mx-auto max-w-2xl space-y-8 py-6 text-center animate-in fade-in duration-300 sm:py-10">
            <ConfettiCelebration />

            <div className="flex flex-col items-center gap-4">
                <div className="relative">
                    <div
                        className="flex size-16 items-center justify-center rounded-lg"
                        style={{ backgroundColor: colorHex }}
                    >
                        <div className="flex size-11 items-center justify-center rounded-lg bg-card text-foreground">
                            <WorkspaceIcon iconId={formData.iconId} size={24} />
                        </div>
                    </div>
                    <CheckCircle2 className="absolute -right-2 -bottom-2 size-6 rounded-lg bg-card text-primary" />
                </div>

                <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-foreground">¡Tu clase está lista!</h2>
                    <p className="text-sm font-medium text-foreground">{className}</p>
                    <p className="mx-auto max-w-md text-sm text-muted-foreground">
                        Lenio preparó tu espacio de trabajo. Todo está configurado para empezar.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
                <Card>
                    <CardContent className="space-y-2">
                        <Calendar className="size-4 text-muted-foreground" />
                        <h3 className="text-sm font-medium text-foreground">Año escolar</h3>
                        <p className="text-xs text-muted-foreground">Tu clase quedó en el año escolar {formData.academicYear}.</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="space-y-2">
                        <CalendarRange className="size-4 text-muted-foreground" />
                        <h3 className="text-sm font-medium text-foreground">Periodos</h3>
                        <p className="text-xs text-muted-foreground">
                            {periodsCount === 1 ? "Definiste 1 periodo." : `Definiste ${periodsCount} periodos.`}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="space-y-2">
                        <Award className="size-4 text-muted-foreground" />
                        <h3 className="text-sm font-medium text-foreground">Evaluación</h3>
                        <p className="text-xs text-muted-foreground">
                            {formData.evaluationType === "quantitative"
                                ? `Escala ${formData.minGrade.toFixed(decimals)} a ${formData.maxGrade.toFixed(decimals)} con ${formData.performanceLevels.length} niveles.`
                                : `Modelo cualitativo con ${formData.performanceLevels.length} conceptos valorativos.`}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
                <Button type="button" size="lg" onClick={() => goTo("students")} disabled={pendingAction !== null} className="w-full sm:w-auto">
                    {pendingAction === "students" ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                    {pendingAction === "students" ? "Cargando estudiantes..." : "Agregar estudiantes"}
                    {pendingAction === null && <ArrowRight className="size-4" />}
                </Button>

                <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    onClick={() => goTo("class")}
                    disabled={pendingAction !== null}
                    className="w-full sm:w-auto"
                >
                    {pendingAction === "class" ? <Loader2 className="size-4 animate-spin" /> : <GraduationCap className="size-4" />}
                    {pendingAction === "class" ? "Entrando..." : "Entrar a mi clase"}
                </Button>

                <Button type="button" size="lg" variant="ghost" onClick={onReset} className="w-full sm:w-auto">
                    <Plus className="size-4" />
                    Crear otra
                </Button>

                <Button type="button" size="lg" variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                    <X className="size-4" />
                    Cerrar
                </Button>
            </div>
        </div>
    )
}
