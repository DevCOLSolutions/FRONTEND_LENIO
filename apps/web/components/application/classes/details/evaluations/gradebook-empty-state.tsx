"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"

interface GradebookEmptyStateProps {
    /** Quien consulta la clase de otro docente no arma la estructura. */
    isReadOnly?: boolean
    /** Abre el asistente de estructura de evaluación. */
    onStartWizard?: () => void
    /** Solo si el espacio ya tiene estructuras guardadas. */
    onUseSavedStructure?: () => void
}

export function GradebookEmptyState({ isReadOnly, onStartWizard, onUseSavedStructure }: GradebookEmptyStateProps) {
    return (
        <ListEmptyState
            illustration={
                // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                <img src="/iconos-lenio/configsclase/planilla.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
            }
            className="py-16 [&>div:first-child]:size-32"
            title={isReadOnly ? "Este periodo aún no tiene estructura de evaluación" : "Aún no tienes una estructura de evaluación"}
            description={isReadOnly ? "Las notas aparecerán aquí cuando su docente la cree." : "Define los ejes, los instrumentos y las actividades con los que vas a calificar este periodo."}
            action={isReadOnly ? undefined :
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
    axes: string[]
    onAddStudents?: () => void
}

/** Ya hay estructura pero no estudiantes: la planilla no se muestra hasta que los haya. */
export function GradebookNoStudentsState({ axes, onAddStudents }: GradebookNoStudentsStateProps) {
    const list = new Intl.ListFormat("es", { type: "conjunction" }).format(axes)

    return (
        <ListEmptyState
            illustration={
                // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                <img src="/iconos-lenio/configsclase/estudiantes.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
            }
            className="py-16 [&>div:first-child]:size-32"
            title="La estructura de evaluación ya está lista"
            description={`${list ? `Quedó con ${list}. ` : ""}${onAddStudents ? "Agrega tus estudiantes para ver la planilla y empezar a calificar." : "La planilla aparece cuando la clase tenga estudiantes."}`}
            action={onAddStudents &&
                <Button className="h-10 px-5 text-sm" onClick={onAddStudents}>
                    Agregar estudiantes
                </Button>
            }
        />
    )
}
