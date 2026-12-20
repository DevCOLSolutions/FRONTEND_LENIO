"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, GraduationCap, Loader2, Plus, UserPlus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Clase } from "@/types/classes"
import { WizardFormState } from "../types"
import { useWorkspaceStore } from "@/store/workspace-store"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { lenioPalette } from "@/lib/palette"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { ConfettiCelebration } from "../confetti-celebration"

interface StepSuccessProps {
    createdClass: Clase | null
    formData: WizardFormState
    onReset: () => void
    onClose: () => void
}

/** Pantalla final: lo justo para celebrar y decidir qué hacer después. */
export function StepSuccess({ createdClass, formData, onReset, onClose }: StepSuccessProps) {
    const router = useRouter()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const { years } = useActiveAcademicYear()
    const workspaceNanoId = activeWorkspace?.nanoId || activeWorkspace?.publicId || ""

    const selectedColor = lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0]
    const colorHex = createdClass?.colorHex || selectedColor?.hex
    const className = createdClass?.nombre || createdClass?.name || formData.name
    const yearName = years.find((y) => y.id === formData.academicYearId)?.name ?? formData.academicYear
    const [pendingAction, setPendingAction] = useState<"class" | "students" | null>(null)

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

    return (
        <div className="relative mx-auto flex max-w-md flex-col items-center gap-5 py-8 text-center animate-in fade-in duration-300 sm:py-12">
            <ConfettiCelebration />

            <div className="relative">
                <div className="flex size-16 items-center justify-center rounded-lg" style={{ backgroundColor: colorHex }}>
                    <div className="flex size-11 items-center justify-center rounded-lg bg-card text-foreground">
                        <WorkspaceIcon iconId={formData.iconId} size={24} />
                    </div>
                </div>
                <CheckCircle2 className="absolute -right-2 -bottom-2 size-6 rounded-lg bg-card text-primary" />
            </div>

            <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">¡Tu clase está lista!</h2>
                <p className="text-sm text-muted-foreground">
                    {className} · {yearName}
                </p>
            </div>

            <div className="flex w-full flex-col gap-2">
                <Button type="button" size="lg" onClick={() => goTo("students")} disabled={pendingAction !== null}>
                    {pendingAction === "students" ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                    {pendingAction === "students" ? "Cargando estudiantes..." : "Agregar estudiantes"}
                    {pendingAction === null && <ArrowRight className="size-4" />}
                </Button>
                <Button type="button" size="lg" variant="outline" onClick={() => goTo("class")} disabled={pendingAction !== null}>
                    {pendingAction === "class" ? <Loader2 className="size-4 animate-spin" /> : <GraduationCap className="size-4" />}
                    {pendingAction === "class" ? "Entrando..." : "Entrar a mi clase"}
                </Button>
                <Button type="button" size="lg" variant="ghost" onClick={onReset} disabled={pendingAction !== null}>
                    <Plus className="size-4" />
                    Crear otra
                </Button>
            </div>
        </div>
    )
}
