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
