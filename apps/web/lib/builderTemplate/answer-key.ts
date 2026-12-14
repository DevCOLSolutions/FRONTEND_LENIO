import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { parseStringList } from "@/components/application/builderTemplates/renderer/nodes/shared/answer-values"

/** Normaliza para comparar: sin mayúsculas, tildes ni espacios sobrantes. */
export function normalizeAnswer(text: string): string {
    return text
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase()
}

/** Cantidad de espacios en blanco (`___`) de un texto. */
export function countBlanks(texto: string): number {
    return (texto.match(/_{3,}/g) ?? []).length
}

/** Indica si la pregunta tiene clave de respuestas definida. */
export function hasAnswerKey(node: TemplateNode): boolean {
    switch (node.type) {
        case "choice":
            return (node.props.correctas ?? []).length > 0
        case "trueFalse":
            return node.props.correcta !== undefined
        case "cloze":
            return (node.props.respuestas ?? []).some((a) => a.trim() !== "")
        default:
            return false
    }
}

/**
 * Compara lo respondido con la clave. Devuelve `null` si la pregunta no tiene clave
 * (no se califica) y `true`/`false` si se pudo calificar.
 */
export function isAnswerCorrect(node: TemplateNode, value: unknown): boolean | null {
    if (!hasAnswerKey(node)) return null
    switch (node.type) {
        case "choice": {
            const expected = [...(node.props.correctas ?? [])].sort()
            const given = (node.props.multiple ? parseStringList(value) : typeof value === "string" && value ? [value] : []).sort()
            return expected.length === given.length && expected.every((id, i) => id === given[i])
        }
        case "trueFalse":
            return value === (node.props.correcta ? "verdadero" : "falso")
        case "cloze": {
            const expected = node.props.respuestas ?? []
            const given = parseStringList(value)
            return expected.every((answer, i) => answer.trim() === "" || normalizeAnswer(answer) === normalizeAnswer(given[i] ?? ""))
        }
        default:
            return null
    }
}
