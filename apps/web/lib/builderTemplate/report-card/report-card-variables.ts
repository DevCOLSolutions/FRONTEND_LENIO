import type { Workspace } from "@/types/workspace"
import type { TemplateVariable, TemplateVariableFuente } from "@/types/builderTemplate/template-variable"

/** Datos que un boletín llena solo. La clave es la misma fuente: `{{estudiante}}`, `{{director}}`… */
export const REPORT_CARD_VARIABLES: TemplateVariable[] = (
    [
        ["estudiante", "Estudiante"],
        ["documento", "Documento"],
        ["curso", "Curso"],
        ["director", "Director de curso"],
        ["periodo", "Periodo"],
        ["anio", "Año lectivo"],
        ["fecha", "Fecha"],
        ["institucion", "Institución"],
        ["nit", "NIT"],
        ["dane", "Código DANE"],
    ] satisfies [TemplateVariableFuente, string][]
).map(([key, label]) => ({ key, label, fuente: key }))

const NOT_SET = "(sin registrar)"

/** Los datos del colegio, iguales en todos sus boletines. */
export const schoolVariables = (workspace: Workspace | null | undefined) => ({
    institucion: workspace?.institutionName || workspace?.name || NOT_SET,
    nit: workspace?.nit || NOT_SET,
    dane: workspace?.daneCode || NOT_SET,
})
