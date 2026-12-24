/** De dónde viene la escala de valoración de una clase, según lo que devuelve el servidor. */
export type ScaleOrigin = { kind: "none" } | { kind: "from"; name: string; modified: boolean } | { kind: "saved"; name: string }

interface SetupOrigin {
  sourceTemplate?: { name: string } | null
  sourceTemplateModified?: boolean
}

export function scaleOrigin(setup: SetupOrigin): ScaleOrigin {
  const name = setup.sourceTemplate?.name?.trim()
  if (!name) return { kind: "none" }
  return { kind: "from", name, modified: Boolean(setup.sourceTemplateModified) }
}

interface ScaleLevel {
  name: string
  minScore?: number | null
  maxScore?: number | null
}

interface ScaleValues {
  minGrade?: number | null
  maxGrade?: number | null
  passingGrade?: number | null
  decimalPlaces?: number | null
  performanceLevels?: ScaleLevel[] | null
}

const levelsKey = (levels: ScaleLevel[] | null | undefined) =>
  (levels ?? [])
    .map((l) => `${l.name.trim().toLowerCase()}:${Number(l.minScore)}-${Number(l.maxScore)}`)
    .sort()
    .join("|")

/** La plantilla guardada que es igual a la escala de la clase, aunque la clase no haya quedado enlazada a ella. */
export function findSameScale<T extends ScaleValues & { name: string }>(setup: ScaleValues, templates: T[]): T | undefined {
  const levels = levelsKey(setup.performanceLevels)
  if (!levels) return undefined
  return templates.find(
    (t) =>
      t.minGrade != null &&
      Number(t.minGrade) === Number(setup.minGrade) &&
      Number(t.maxGrade) === Number(setup.maxGrade) &&
      Number(t.passingGrade) === Number(setup.passingGrade) &&
      Number(t.decimalPlaces ?? 1) === Number(setup.decimalPlaces ?? 1) &&
      levelsKey(t.performanceLevels) === levels
  )
}

/** Frase corta para mostrar bajo el título de la sección. */
export function originDescription(origin: ScaleOrigin): string {
  if (origin.kind === "none") return "Esta clase no parte de una escala guardada."
  if (origin.kind === "saved") return `Esta escala ya está guardada como la plantilla ${origin.name}. Aplica a todos los periodos.`
  return origin.modified
    ? `Usaste la plantilla ${origin.name} y le hiciste cambios solo para esta clase.`
    : `Usaste la plantilla ${origin.name}. Aplica a todos los periodos.`
}
