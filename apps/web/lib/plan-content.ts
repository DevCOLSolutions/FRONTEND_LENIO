import type { TemplateFieldValueData } from "@/types/builderTemplate/template-instance"

/** Si ya se escribió algo en la hoja. Una tabla se guarda como texto con sus celdas: cuenta solo si alguna tiene algo. */
export function hasPlanContent(values: Record<string, TemplateFieldValueData>) {
    return Object.values(values).some(filled)
}

function filled(value: unknown): boolean {
    if (Array.isArray(value)) return value.some(filled)
    if (value === null || value === undefined || value === false) return false
    if (typeof value !== "string") return true
    if (value.startsWith("[")) {
        try {
            return filled(JSON.parse(value))
        } catch {
            return true
        }
    }
    return value.trim() !== ""
}
