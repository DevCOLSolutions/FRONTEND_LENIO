/** De dónde viene la escala de valoración de una clase, según lo que devuelve el servidor. */
export type ScaleOrigin = { kind: "none" } | { kind: "from"; name: string; modified: boolean }

interface SetupOrigin {
  sourceTemplate?: { name: string } | null
  sourceTemplateModified?: boolean
}

export function scaleOrigin(setup: SetupOrigin): ScaleOrigin {
  const name = setup.sourceTemplate?.name?.trim()
  if (!name) return { kind: "none" }
  return { kind: "from", name, modified: Boolean(setup.sourceTemplateModified) }
}

/** Frase corta para mostrar bajo el título de la sección. */
export function originDescription(origin: ScaleOrigin): string {
  if (origin.kind === "none") return "Esta clase no parte de una escala guardada."
  return origin.modified
    ? `Usaste la plantilla ${origin.name} y le hiciste cambios solo para esta clase.`
    : `Usaste la plantilla ${origin.name}. Aplica a todos los periodos.`
}
