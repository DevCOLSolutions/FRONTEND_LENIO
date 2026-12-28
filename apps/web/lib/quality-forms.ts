import { resolveFillVariables } from "@/lib/builderTemplate/fill-variables"
import { formatDate } from "@/lib/dateFormat"
import type { QualityFormSheet } from "@/types/quality-forms"

/**
 * Los datos que la hoja escribe sola. Mientras se llena usa el día de hoy; ya terminada, el día en que ocurrió. Un
 * registro del colegio no es de un curso ni de un estudiante: esos quedan en blanco.
 */
export const sheetVariables = (sheet: Pick<QualityFormSheet, "variables" | "filledByName" | "institutionName" | "occurredOn" | "period">, today: string) =>
    resolveFillVariables(sheet.variables, {
        teacher: sheet.filledByName,
        institution: sheet.institutionName,
        period: sheet.period ?? "",
        today: formatDate(sheet.occurredOn ?? today),
        className: "",
        student: "",
    })
