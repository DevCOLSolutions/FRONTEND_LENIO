import type { QualityChangeKind, QualityVersionRule } from "@/types/quality"

export const CHANGE_KIND_LABEL: Record<QualityChangeKind, string> = {
    Major: "Cambio mayor",
    Minor: "Cambio menor",
    Patch: "Corrección",
}

/** Cómo se escribe una versión según cuántos números usa el colegio. */
export const LEVEL_OPTIONS = [
    { value: "3", label: "1.0.0 · tres números" },
    { value: "2", label: "1.0 · dos números" },
    { value: "1", label: "1 · un número" },
]

/** Una versión de ejemplo, para mostrar en un campo cómo se escribe. */
export const versionExample = (levels: number) => ["4", "5", "0"].slice(0, levels).join(".")

/** Lo que falta para poder guardar la regla. Los niveles que no se usan también guardan su texto. */
export function ruleProblem(rule: QualityVersionRule): string | null {
    const empty = rule.changes.find((c) => !c.meaning.trim())
    return empty ? `Escribe qué significa «${CHANGE_KIND_LABEL[empty.kind]}».` : null
}
