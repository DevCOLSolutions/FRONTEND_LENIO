import type { PeriodEvent } from "@/types/period-history"

const ACTION: Record<PeriodEvent["action"], string> = {
    Closed: "Cerró",
    Submitted: "Pidió reabrir",
    Reopened: "Reabrió",
    Declined: "Decidió no reabrir",
}

/** «Pidió reabrir Periodo 1». */
export const periodEventText = (event: Pick<PeriodEvent, "action" | "periodName">) => `${ACTION[event.action]} ${event.periodName}`

/** Lo último que pasó con un periodo. Los eventos llegan del más reciente al más antiguo. */
export const lastEventOf = (events: PeriodEvent[] | undefined, periodId: string | undefined) => events?.find((e) => e.periodId === periodId)

/** En qué va la solicitud de reabrir un periodo cerrado. Sin solicitud, nada. */
export function reopeningNote(last: PeriodEvent | undefined): string | null {
    if (last?.action === "Submitted") return `${last.by} pidió reabrirlo: «${last.reason}». Falta la respuesta de rectoría o coordinación.`
    if (last?.action === "Declined") return `${last.by} decidió no reabrirlo: «${last.reason}».`
    return null
}
