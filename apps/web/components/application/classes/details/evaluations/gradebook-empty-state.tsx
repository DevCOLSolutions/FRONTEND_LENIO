"use client"

import React from "react"
import { Copy } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"
import { TypewriterIcon } from "@/components/application/icons/typewriter-icon"

interface GradebookEmptyStateProps {
    /** Abre el asistente de estructura de evaluación. */
    onStartWizard?: () => void
    /** Solo si otro periodo ya tiene estructura que se pueda copiar. */
    onCloneFromPreviousPeriod?: () => void
    /** Solo si el espacio ya tiene estructuras guardadas. */
    onUseSavedStructure?: () => void
    previousPeriodName?: string
}

export function GradebookEmptyState({ onStartWizard, onCloneFromPreviousPeriod, onUseSavedStructure, previousPeriodName }: GradebookEmptyStateProps) {
    return (
        <ListEmptyState
            illustration={<TypewriterIcon />}
            title="No encontramos una estructura de evaluación"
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
                    {onCloneFromPreviousPeriod && (
                        <Button variant="ghost" className="h-10 px-5 text-sm" onClick={onCloneFromPreviousPeriod}>
                            <Copy className="size-4" />
                            {previousPeriodName ? `Copiar de ${previousPeriodName}` : "Copiar de otro periodo"}
                        </Button>
                    )}
                </div>
            }
        />
    )
}
