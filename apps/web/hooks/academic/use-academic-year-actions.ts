"use client"

import { useCallback, useState } from "react"
import { sileo } from "sileo"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import type { YearActionId } from "@/lib/academic/year-actions"
import type { AcademicYear } from "@/types/academic-year"

type RunnableAction = Exclude<YearActionId, "edit">

interface Outcome {
    title: string
    description?: string
}

const DONE: Record<RunnableAction, (year: AcademicYear) => Outcome> = {
    activate: (y) => ({ title: `«${y.name}» es ahora el año activo`, description: "Las clases, matrículas y evaluaciones nuevas trabajan en este año." }),
    close: (y) => ({ title: `«${y.name}» cerrado`, description: "Pasa a ser parte del historial." }),
    revertToPlanning: (y) => ({ title: `«${y.name}» volvió a planeación` }),
    archive: (y) => ({ title: `«${y.name}» archivado` }),
    unarchive: (y) => ({ title: `«${y.name}» desarchivado`, description: "Quedó como un año cerrado." }),
    delete: (y) => ({ title: `«${y.name}» eliminado`, description: "Está en la papelera de Ajustes: puedes recuperarlo mientras no se borre definitivamente." }),
}

const FAILED: Record<RunnableAction, string> = {
    activate: "No se pudo activar el año",
    close: "No se pudo cerrar el año",
    revertToPlanning: "No se pudo regresar el año a planeación",
    archive: "No se pudo archivar el año",
    unarchive: "No se pudo desarchivar el año",
    delete: "No se pudo eliminar el año",
}

/** Las acciones sobre un año escolar (activar, cerrar, archivar, eliminar…) con sus avisos. Una sola para todas las pantallas. */
export function useAcademicYearActions() {
    const { setActiveYear, updateYear, deleteYear } = useAcademicYears()
    const [pendingAction, setPendingAction] = useState<RunnableAction | null>(null)

    /** Devuelve `true` si salió bien, para que la pantalla pueda, por ejemplo, volver a la lista tras eliminar. */
    const run = useCallback(
        async (action: RunnableAction, year: AcademicYear): Promise<boolean> => {
            setPendingAction(action)
            try {
                if (action === "activate") await setActiveYear(year.id)
                else if (action === "delete") await deleteYear(year.id)
                else {
                    const status = action === "close" || action === "unarchive" ? "closed" : action === "archive" ? "archived" : "planning"
                    await updateYear(year.id, { status })
                }
                sileo.success(DONE[action](year))
                return true
            } catch (error) {
                sileo.error({
                    title: FAILED[action],
                    description: error instanceof Error && error.message ? error.message : "Inténtalo de nuevo en un momento.",
                })
                return false
            } finally {
                setPendingAction(null)
            }
        },
        [setActiveYear, updateYear, deleteYear]
    )

    return { run, pendingAction }
}
