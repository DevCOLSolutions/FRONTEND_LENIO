"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Clase } from "@/types/classes"
import { WizardFormState } from "../types"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useModalStore } from "@/store/modal-store"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { lenioPalette } from "@/lib/palette"
import { Button } from "@workspace/ui/components/button"
import { ConfettiCelebration } from "../confetti-celebration"
import {
    CheckCircle2,
    Calendar,
    Award,
    Users,
    UserPlus,
    ArrowRight,
    Plus,
    Sparkles,
    GraduationCap,
    FolderKanban,
    Loader2,
    X,
} from "lucide-react"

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

    const selectedColor =
        lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0]
    const colorHex = createdClass?.colorHex || selectedColor?.hex || "#3E8B76"

    const className = createdClass?.nombre || createdClass?.name || formData.name
    const [isEntering, setIsEntering] = useState(false)
    const [isRedirectingStudents, setIsRedirectingStudents] = useState(false)

    function handleEnterClass() {
        if (isEntering || isRedirectingStudents) return
        setIsEntering(true)
        const targetId = createdClass?.nanoId || createdClass?.id
        onClose()
        if (targetId && workspaceNanoId) {
            router.push(`/w/${workspaceNanoId}/classes/${targetId}`)
        } else if (workspaceNanoId) {
            router.push(`/w/${workspaceNanoId}/classes`)
        }
    }

    function handleGoToStudents() {
        if (isEntering || isRedirectingStudents) return
        setIsRedirectingStudents(true)
        const targetId = createdClass?.nanoId || createdClass?.id
        onClose()
        if (targetId && workspaceNanoId) {
            router.push(`/w/${workspaceNanoId}/classes/${targetId}/students`)
        } else if (workspaceNanoId) {
            router.push(`/w/${workspaceNanoId}/classes`)
        }
    }

    return (
        <div className="relative max-w-2xl mx-auto py-6 sm:py-10 text-center space-y-8 animate-in fade-in zoom-in-95 duration-300">
            {/* Celebración de Confeti envolvente desde los laterales */}
            <ConfettiCelebration colors={[colorHex, "#10B981", "#F59E0B", "#6366F1", "#EC4899", "#8B5CF6", "#06B6D4"]} />
            {/* Celebratory Icon & Badge */}
            <div className="flex flex-col items-center gap-3">
                <div className="relative">
                    <div
                        className="size-20 rounded-lg flex items-center justify-center shadow-xl ring-4 ring-emerald-500/20"
                        style={{ backgroundColor: colorHex }}
                    >
                        <div className="bg-card rounded-lg size-14 flex items-center justify-center text-3xl shadow-sm text-foreground">
                            <WorkspaceIcon iconId={formData.iconId} size={32} />
                        </div>
                    </div>
                    <div className="absolute -bottom-2 -right-2 size-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md ring-2 ring-white">
                        <CheckCircle2 className="size-4 stroke-[3]" />
                    </div>
                </div>

                <div className="space-y-1 mt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold border border-emerald-300">
                        <Sparkles className="size-3" /> ¡Tu clase está lista!
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-foreground dark:text-white tracking-tight">
                        {className}
                    </h2>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        LENIO preparó tu espacio de trabajo. Todo está configurado y listo para tus sesiones pedagógicas.
                    </p>
                </div>
            </div>

            {/* 3 tarjetas de resumen (Año escolar, Evaluación, Estudiantes) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left">
                {/* 1. Año escolar */}
                <div className="p-4 rounded-lg border border-border bg-card shadow-xs space-y-2">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <Calendar className="size-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-foreground dark:text-white">
                            Año escolar
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Tu clase quedó en el año escolar {formData.academicYear}. Los periodos los agregas después.
                        </p>
                    </div>
                </div>

                {/* 2. Evaluación */}
                <div className="p-4 rounded-lg border border-border bg-card shadow-xs space-y-2">
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <Award className="size-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-foreground dark:text-white">
                            Evaluación & SIEE
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {formData.evaluationType === "quantitative"
                                ? `Escala ${formData.minGrade.toFixed(formData.decimalPlaces ?? 1)} a ${formData.maxGrade.toFixed(formData.decimalPlaces ?? 1)} con ${formData.performanceLevels.length} niveles activos.`
                                : `Modelo cualitativo con ${formData.performanceLevels.length} conceptos valorativos.`}
                        </p>
                    </div>
                </div>

                {/* 3. Estudiantes */}
                <div
                    onClick={handleGoToStudents}
                    className="p-4 rounded-lg border border-border bg-card shadow-xs space-y-2 cursor-pointer transition-all hover:border-emerald-500/50 hover:bg-primary/10 group"
                >
                    <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <Users className="size-4" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-foreground dark:text-white flex items-center justify-between">
                            <span>Estudiantes</span>
                            <ArrowRight className="size-3 text-muted-foreground group-hover:text-primary transition-colors" />
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Espacio de matrícula y lista escolar listos para vincular alumnos.
                        </p>
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button
                    type="button"
                    onClick={handleGoToStudents}
                    disabled={isEntering || isRedirectingStudents}
                    className="w-full sm:w-auto h-11 px-6 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 cursor-pointer gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    {isRedirectingStudents ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Cargando estudiantes...</span>
                        </>
                    ) : (
                        <>
                            <UserPlus className="size-4" />
                            <span>Comienza a agregar a tus estudiantes</span>
                            <ArrowRight className="size-3.5" />
                        </>
                    )}
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    onClick={handleEnterClass}
                    disabled={isEntering || isRedirectingStudents}
                    className="w-full sm:w-auto h-11 px-5 text-xs font-semibold rounded-lg border-border hover:bg-muted/50 cursor-pointer gap-2"
                >
                    {isEntering ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Entrando...</span>
                        </>
                    ) : (
                        <>
                            <GraduationCap className="size-4" />
                            <span>Entrar a mi clase</span>
                        </>
                    )}
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    onClick={onReset}
                    className="w-full sm:w-auto h-11 px-4 text-xs font-semibold rounded-lg text-muted-foreground hover:bg-muted/50 cursor-pointer gap-1.5"
                >
                    <Plus className="size-3.5" />
                    <span>Crear otra</span>
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    onClick={onClose}
                    className="w-full sm:w-auto h-11 px-4 text-xs font-semibold rounded-lg text-muted-foreground hover:bg-muted/50 cursor-pointer gap-1.5"
                >
                    <X className="size-3.5" />
                    <span>Cerrar</span>
                </Button>
            </div>
        </div>
    )
}
