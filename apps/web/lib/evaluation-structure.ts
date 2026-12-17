import type { EvaluationNodeDto } from "@/types/gradebook"

/** Plantilla de estructura de evaluación tal como la lista el servidor. */
export interface EvaluationStructureTemplate {
  id: string
  publicId?: string
  name: string
  description?: string | null
  scaleMin: number
  scaleMax: number
  passingScore: number
  decimalPlaces: number
  nodeCount?: number
  activityCount?: number
  /** Cuántas estructuras de clase parten de esta plantilla. */
  usedByCount?: number
  /** Nodos de primer nivel con su peso en porcentaje. */
  rootNodes?: { name: string; weightPercentage: number }[]
}

export const NAME_MAX = 150

export const structureId = (t: { id: string; publicId?: string }) => t.publicId ?? t.id

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** "4 ejes · 12 actividades", o "Sin actividades todavía" si la estructura está vacía. */
export function structureSummary(t: Pick<EvaluationStructureTemplate, "rootNodes" | "activityCount">): string {
  const axes = t.rootNodes?.length ?? 0
  const activities = t.activityCount ?? 0
  if (axes === 0 && activities === 0) return "Sin actividades todavía"
  return `${plural(axes, "eje", "ejes")} · ${plural(activities, "actividad", "actividades")}`
}

/** "Sin clases todavía", "1 clase" o "3 clases". */
export const structureUsage = (count: number) => (count === 0 ? "Sin clases todavía" : plural(count, "clase", "clases"))

/** Lo que se le dice a la persona al eliminar: cuántas clases usan la estructura y que no cambian. */
export function structureDeleteMessage(count: number | undefined): string {
  if (!count) return "Las clases que ya la usan no cambian."
  return count === 1 ? "Una clase la usa y seguirá igual." : `${count} clases la usan y seguirán igual.`
}

/** "Creada desde «X»" para la estructura de una clase, o null si no viene de una plantilla. */
export function structureOrigin(sourceTemplate: { name: string } | null | undefined): string | null {
  const name = sourceTemplate?.name?.trim()
  return name ? `Creada desde «${name}».` : null
}

/** Huella de una estructura: sus ejes (primer nivel) con su peso y cuántas actividades tiene. */
function fingerprint(s: { rootNodes?: { name?: string; weightPercentage?: number }[]; activityCount?: number }): string | null {
  const roots = (s.rootNodes ?? []).filter((n) => typeof n.name === "string")
  if (roots.length === 0) return null
  const parts = roots.map((n) => `${(n.name ?? "").trim().toLowerCase()}:${Math.round((n.weightPercentage ?? 0) * 100)}`).sort()
  return `${parts.join("|")}#${s.activityCount ?? 0}`
}

/** true si ya hay una plantilla con los mismos ejes, pesos y número de actividades (el servidor no enlaza la estructura de la clase con la plantilla que se guardó a partir de ella). */
export function matchesSavedStructure(
  scheme: { rootNodes?: { name?: string; weightPercentage?: number }[]; activityCount?: number },
  templates: Pick<EvaluationStructureTemplate, "rootNodes" | "activityCount">[]
): boolean {
  const own = fingerprint(scheme)
  if (!own) return false
  return templates.some((t) => fingerprint(t) === own)
}

/** Peso en porcentaje con coma decimal y sin ceros sobrantes: 30 %, 12,5 %. */
export function formatWeight(percentage: number): string {
  return `${percentage.toLocaleString("es-CO", { maximumFractionDigits: 1 })} %`
}

/** Un nodo del árbol listo para dibujar, con su nivel de sangría. */
export interface TreeRow {
  id: string
  name: string
  weightPercentage: number
  isGroup: boolean
  depth: number
}

/** Aplana el árbol de la estructura en filas, en orden de aparición. */
export function flattenStructure(nodes: EvaluationNodeDto[] | undefined, depth = 0): TreeRow[] {
  if (!nodes) return []
  return [...nodes]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .flatMap((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0)
      const isGroup = hasChildren || node.nodeType === 1 || node.nodeType === "Group"
      const weight = node.weightPercentage ?? node.weightBps / 100
      return [{ id: node.publicId ?? node.id, name: node.name, weightPercentage: weight, isGroup, depth }, ...flattenStructure(node.children, depth + 1)]
    })
}

/** Nombre para una copia: "Nombre (copia)", y "(copia 2)", "(copia 3)"… si ya existe. */
export function copyName(name: string, existing: string[]): string {
  const taken = new Set(existing.map((n) => n.trim().toLowerCase()))
  const base = name.trim()
  let candidate = `${base} (copia)`
  let n = 2
  while (taken.has(candidate.toLowerCase())) candidate = `${base} (copia ${n++})`
  return candidate
}
