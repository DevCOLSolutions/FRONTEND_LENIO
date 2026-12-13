"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { Plus, Sparkles, Layers, BookTemplate, Settings, CheckCircle2, ShieldAlert } from "lucide-react"

interface GradebookEmptyStateProps {
    hasScheme?: boolean
    periodName?: string
    onCreateScheme?: () => void
    onApplyTemplate?: () => void
    onOpenSettings?: () => void
    onAddActivity?: () => void
    onAddComponent?: () => void
    onInitializeDefaultStructure?: () => void
    onCloneFromPreviousPeriod?: () => void
    previousPeriodName?: string
    isInitializing?: boolean
}

export function GradebookEmptyState({
    hasScheme = true,
    periodName,
    onCreateScheme,
    onApplyTemplate,
    onOpenSettings,
    onAddActivity,
    onAddComponent,
    onInitializeDefaultStructure,
    onCloneFromPreviousPeriod,
    previousPeriodName,
    isInitializing = false,
}: GradebookEmptyStateProps) {
    if (!hasScheme) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[420px] p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs">
                <div className="size-16 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 shadow-inner">
                    <Layers className="size-8 stroke-[1.5]" />
                </div>

                <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-1.5">
                    {periodName ? `No hay esquema de evaluación para ${periodName}` : "No hay un esquema de evaluación para esta clase"}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mb-6 leading-relaxed">
                    Cada periodo académico cuenta con su propia estructura evaluativa independiente. Crea un nuevo esquema o copia la estructura desde otro periodo.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    {onCreateScheme && (
                        <Button
                            type="button"
                            onClick={onCreateScheme}
                            className="h-10 px-5 text-xs font-medium rounded-lg  gap-2 shadow-md cursor-pointer"
                        >
                            <Plus className="size-4" />
                            <span>{periodName ? `Crear Esquema para ${periodName}` : "Crear Esquema de Evaluación"}</span>
                        </Button>
                    )}

                    {onCloneFromPreviousPeriod && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCloneFromPreviousPeriod}
                            className="h-10 px-4 text-xs font-medium rounded-lg gap-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                        >
                            <Sparkles className="size-4 text-emerald-600" />
                            <span>{previousPeriodName ? `Copiar estructura de ${previousPeriodName}` : "Copiar estructura de otro periodo"}</span>
                        </Button>
                    )}

                    {onApplyTemplate && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onApplyTemplate}
                            className="h-10 px-4 text-xs font-medium rounded-lg gap-2 border-slate-300 dark:border-slate-700 cursor-pointer"
                        >
                            <BookTemplate className="size-4 text-warning" />
                            <span>Aplicar Plantilla Institucional</span>
                        </Button>
                    )}

                    {onOpenSettings && (
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={onOpenSettings}
                            className="h-10 px-3 text-xs font-medium rounded-lg gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer"
                        >
                            <Settings className="size-4" />
                            <span>Configuración de Calificación</span>
                        </Button>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[380px] p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs">
            <div className="size-14 rounded-lg bg-muted text-primary flex items-center justify-center mb-4 shadow-inner">
                <Layers className="size-7 stroke-[1.5]" />
            </div>

            <h3 className="text-base font-medium text-slate-900 dark:text-white mb-1">
                El Calificador aún no tiene actividades
            </h3>
            <p className="text-xs text-slate-500 max-w-md mb-6 leading-relaxed">
                Empieza creando ejes de evaluación (ej. Talleres, Parciales, Autoevaluación) o añade directamente la primera actividad calificada para tus estudiantes.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
                {onInitializeDefaultStructure && (
                    <Button
                        type="button"
                        onClick={onInitializeDefaultStructure}
                        disabled={isInitializing}
                        className="h-9 px-4 text-xs font-medium rounded-lg  gap-2 shadow-sm cursor-pointer"
                    >
                        <Sparkles className="size-3.5 text-warning" />
                        <span>{isInitializing ? "Generando..." : "Generar Estructura Inicial Sugerida"}</span>
                    </Button>
                )}

                {onAddActivity && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onAddActivity}
                        className="h-9 px-4 text-xs font-medium rounded-lg gap-2 border-slate-300 dark:border-slate-700 cursor-pointer"
                    >
                        <Plus className="size-3.5" />
                        <span>Nueva Actividad</span>
                    </Button>
                )}

                {onAddComponent && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onAddComponent}
                        className="h-9 px-4 text-xs font-medium rounded-lg gap-2 border-slate-300 dark:border-slate-700 cursor-pointer"
                    >
                        <Layers className="size-3.5" />
                        <span>Nuevo Eje de Evaluación</span>
                    </Button>
                )}
            </div>
        </div>
    )
}
