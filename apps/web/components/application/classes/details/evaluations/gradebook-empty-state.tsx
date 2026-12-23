"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"

interface GradebookEmptyStateProps {
    /** Abre el asistente de estructura de evaluación. */
    onStartWizard?: () => void
    /** Solo si el espacio ya tiene estructuras guardadas. */
    onUseSavedStructure?: () => void
}

export function GradebookEmptyState({ onStartWizard, onUseSavedStructure }: GradebookEmptyStateProps) {
    return (
        <ListEmptyState
            illustration={
                // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                <img src="/iconos-lenio/configsclase/planilla.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
            }
            className="py-16 [&>div:first-child]:size-32"
            title="Aún no tienes una estructura de evaluación"
            description="Define los ejes, los instrumentos y las actividades con los que vas a calificar este periodo."
            action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {onStartWizard && (
                        <Button className="h-10 px-5 text-sm" onClick={onStartWizard}>
                            Crear estructura
                        </Button>
                    )}
                    {onUseSavedStructure && (
                        <Button variant="outline" className="h-10 px-5 text-sm" onClick={onUseSavedStructure}>
                            Usar una estructura guardada
                        </Button>
                    )}
                </div>
            }
        />
    )
}

interface GradebookNoStudentsStateProps {
    /** Los ejes de la estructura que ya quedó creada */
    axes: Array<{ name: string; weight: number }>
    onAddStudents: () => void
}

/** Ya hay estructura pero no estudiantes: la planilla no se muestra hasta que los haya. */
export function GradebookNoStudentsState({ axes, onAddStudents }: GradebookNoStudentsStateProps) {
    const list = new Intl.ListFormat("es", { type: "conjunction" }).format(axes.map((axis) => `${axis.name} ${Math.round(axis.weight * 100) / 100} %`))

    return (
        <ListEmptyState
            illustration={
                // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                <img src="/iconos-lenio/configsclase/estudiantes.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
            }
            className="py-16 [&>div:first-child]:size-32"
            title="Tu estructura de evaluación ya está lista"
            description={`${list ? `Quedó con ${list}. ` : ""}Agrega tus estudiantes para ver la planilla y empezar a calificar.`}
            action={
                <Button className="h-10 px-5 text-sm" onClick={onAddStudents}>
                    Agregar estudiantes
                </Button>
            }
        />
    )
}
