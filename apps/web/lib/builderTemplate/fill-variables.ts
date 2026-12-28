import type { TemplateVariable } from "@/types/builderTemplate/template-variable"

export interface FillVariableContext {
    teacher: string
    className: string
    institution: string
    period: string
    today: string
    /** Sin él, la variable del estudiante se deja como está en el formato. */
    student?: string
}

/** Valor de cada variable del formato según de dónde sale (docente, clase, periodo, institución, fecha). */
export function resolveFillVariables(variables: TemplateVariable[], context: FillVariableContext): Record<string, string> {
    const values: Partial<Record<string, string>> = {
        docente: context.teacher,
        curso: context.className,
        institucion: context.institution,
        periodo: context.period,
        fecha: context.today,
        estudiante: context.student,
    }
    const result: Record<string, string> = {}
    for (const variable of variables) {
        const value = values[variable.fuente]
        if (value !== undefined) result[variable.key] = value
    }
    return result
}
