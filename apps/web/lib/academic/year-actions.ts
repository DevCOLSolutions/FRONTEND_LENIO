import type { AcademicYear } from "@/types/academic-year"

/** Quién administra el espacio: el servidor valida de verdad; aquí solo se evita ofrecer lo que fallaría. */
export function canManageAcademicYears(role?: string | null): boolean {
    return Boolean(role && ["owner", "admin"].includes(role.toLowerCase()))
}

export type YearActionId = "edit" | "activate" | "close" | "revertToPlanning" | "archive" | "unarchive" | "delete"

export interface YearAction {
    id: YearActionId
    /** Si es falso se muestra apagada, con `reason` explicando por qué. */
    enabled: boolean
    reason?: string
}

/** Dice qué falta para poder cerrar el año: los periodos que siguen abiertos, por su nombre. */
function closeBlockedReason(periods: { name?: string; status: string }[]): string {
    const open = periods.filter((p) => p.status !== "closed")
    if (open.length === 0) return "Este año aún no tiene periodos que cerrar. Defínelos en su calendario."
    const names = open.map((p) => p.name).filter(Boolean)
    return names.length > 0 ? `Falta cerrar: ${names.join(", ")}.` : `Falta cerrar ${open.length} ${open.length === 1 ? "periodo" : "periodos"}.`
}

/**
 * Las acciones que corresponden a un año escolar según su estado, con la razón cuando una no se puede hacer aún.
 * `otherActiveYearName` es el nombre del año que ya está activo en el espacio, si lo hay: mientras exista, otro año no se puede iniciar.
 */
export function yearActions(year: AcademicYear, otherActiveYearName?: string | null): YearAction[] {
    const periods = year.temporality?.periods ?? []
    const hasPeriods = periods.length > 0
    const allPeriodsClosed = hasPeriods && periods.every((p) => p.status === "closed")
    const isCurrent = year.isCurrentActive || year.status === "active"
    const hasClasses = (year.classesCount ?? 0) > 0
    const actions: YearAction[] = []

    if (year.status !== "closed" && year.status !== "archived") actions.push({ id: "edit", enabled: true })

    if (!isCurrent && year.status === "planning") {
        if (otherActiveYearName) {
            actions.push({
                id: "activate",
                enabled: false,
                reason: `Ya tienes un año activo: ${otherActiveYearName}. Ciérralo o regrésalo a planeación para iniciar este.`,
            })
        } else {
            actions.push({
                id: "activate",
                enabled: hasClasses,
                reason: hasClasses ? undefined : "Agrega clases para iniciar el año escolar.",
            })
        }
    }

    if (isCurrent) {
        // Un año sin clases no tiene nada que cerrar: no se ofrece cerrarlo (se puede regresar a planeación o eliminar).
        if (hasClasses) {
            actions.push({
                id: "close",
                enabled: allPeriodsClosed,
                reason: allPeriodsClosed ? undefined : closeBlockedReason(periods),
            })
        }
        actions.push({ id: "revertToPlanning", enabled: true })
    }

    if (!year.isCurrentActive) {
        actions.push(year.status === "archived" ? { id: "unarchive", enabled: true } : { id: "archive", enabled: true })
    }

    // Eliminar va a la papelera y se puede recuperar. Vale para cualquier año vacío, también el activo: sin clases no hay nada que cerrar.
    actions.push({
        id: "delete",
        enabled: !hasClasses,
        reason: hasClasses ? "Tiene clases, incluidas las archivadas. Elimínalas primero." : undefined,
    })

    return actions
}
