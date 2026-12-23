import type { BulkEvaluationNodeItem } from "@/types/gradebook"
import { WEIGHT_TOLERANCE, equalWeights, parseWeight, round2 } from "@/components/application/modals/new-class/periods-utils"

/** Total de basis points que representa el 100% entre hermanos. */
export const TOTAL_BPS = 10000

/**
 * Nodo del borrador. La profundidad define qué es:
 * 0 = eje (¿qué evalúo?), 1 = instrumento (¿con qué evidencia?), 2 = actividad (la tarea que se califica).
 */
export interface DraftNode {
    id: string
    name: string
    /** Porcentaje dentro de su nivel (del periodo para ejes; del eje para instrumentos; del instrumento para actividades). */
    weight: string
    colorHex?: string
    children: DraftNode[]
}

export const MAX_DEPTH = 2

export function sumWeights(items: Array<{ weight: string }>): number {
    return items.reduce((sum, item) => sum + (parseWeight(item.weight) ?? 0), 0)
}

export function isSum100(items: Array<{ weight: string }>): boolean {
    return Math.abs(sumWeights(items) - 100) <= WEIGHT_TOLERANCE
}

/** Reparte 100% en partes iguales entre los elementos, respetando el orden. */
export function withEqualWeights<T extends { weight: string }>(items: T[]): T[] {
    const weights = equalWeights(items.length)
    return items.map((item, index) => ({ ...item, weight: String(weights[index] ?? "") }))
}

export interface NodeErrors {
    name?: string
    weight?: string
    /** Problema con la suma de los hijos (deben sumar 100 si hay alguno). */
    children?: string
}

export interface StructureValidation {
    /** Errores por id de nodo. */
    byNode: Record<string, NodeErrors>
    /** Problemas a nivel de la lista de ejes (vacía o suma distinta de 100). */
    list?: string
    isValid: boolean
}

const NAME_ERRORS = ["Escribe el nombre del eje.", "Escribe el nombre del instrumento.", "Escribe el nombre de la actividad."]
const CHILD_LABELS = ["Los ejes", "Los instrumentos de este eje", "Las actividades de este instrumento"]

function checkWeight(raw: string): string | undefined {
    const value = parseWeight(raw)
    if (value === null) return "Indica el porcentaje."
    if (value <= 0 || value > 100) return "Debe estar entre 0 y 100."
    return undefined
}

/** Deja solo los primeros niveles: 1 son los ejes, 2 añade instrumentos, 3 las actividades. */
export function pruneToDepth(nodes: DraftNode[], depth: number): DraftNode[] {
    return nodes.map((node) => ({ ...node, children: depth > 1 ? pruneToDepth(node.children, depth - 1) : [] }))
}

export function validateStructure(axes: DraftNode[]): StructureValidation {
    const byNode: Record<string, NodeErrors> = {}
    let valid = true

    if (axes.length === 0) {
        return { byNode, list: "Agrega al menos un eje.", isValid: false }
    }

    const visit = (node: DraftNode, depth: number) => {
        const errors: NodeErrors = {}
        if (!node.name.trim()) errors.name = NAME_ERRORS[depth]
        errors.weight = checkWeight(node.weight)

        if (node.children.length > 0 && !isSum100(node.children)) {
            errors.children = `${CHILD_LABELS[depth + 1]} suman ${round2(sumWeights(node.children))}%. Deben sumar 100%.`
        }

        if (errors.name || errors.weight || errors.children) {
            byNode[node.id] = errors
            valid = false
        }
        for (const child of node.children) visit(child, depth + 1)
    }
    axes.forEach((axis) => visit(axis, 0))

    let list: string | undefined
    if (!isSum100(axes)) {
        list = `${CHILD_LABELS[0]} suman ${round2(sumWeights(axes))}%. Deben sumar 100%.`
        valid = false
    }

    return { byNode, list, isValid: valid }
}

/**
 * Convierte porcentajes a basis points enteros que suman exactamente 10.000
 * (método del mayor resto), porque el backend exige que los hermanos sumen 100%.
 */
export function percentagesToBps(percentages: number[]): number[] {
    if (percentages.length === 0) return []
    const total = percentages.reduce((a, b) => a + b, 0)
    if (total <= 0) return percentages.map(() => 0)

    const raw = percentages.map((p) => (p / total) * TOTAL_BPS)
    const floors = raw.map((v) => Math.floor(v))
    let remaining = TOTAL_BPS - floors.reduce((a, b) => a + b, 0)

    const order = raw
        .map((v, index) => ({ index, fraction: v - Math.floor(v) }))
        .sort((a, b) => b.fraction - a.fraction)

    for (const { index } of order) {
        if (remaining <= 0) break
        floors[index] = (floors[index] ?? 0) + 1
        remaining -= 1
    }
    return floors
}

/** Árbol para el endpoint masivo: ejes y instrumentos son Group; las actividades son Leaf. */
export function buildBulkNodes(nodes: DraftNode[], depth = 0): BulkEvaluationNodeItem[] {
    const bps = percentagesToBps(nodes.map((n) => parseWeight(n.weight) ?? 0))

    return nodes.map((node, index) => {
        const isLeaf = depth >= MAX_DEPTH
        return {
            name: node.name.trim(),
            weightBps: bps[index] ?? 0,
            nodeType: isLeaf ? 2 : 1,
            orderIndex: index + 1,
            colorHex: isLeaf ? null : node.colorHex ?? null,
            children: isLeaf ? undefined : buildBulkNodes(node.children, depth + 1),
        }
    })
}

/** Copia profunda con ids nuevos, para que la copia se pueda cambiar sin tocar el original. */
export function cloneNodes(nodes: DraftNode[], makeId: () => string): DraftNode[] {
    return nodes.map((node) => ({ ...node, id: makeId(), children: cloneNodes(node.children, makeId) }))
}

const sameName = (a: DraftNode, b: DraftNode) => a.name.trim().toLowerCase() === b.name.trim().toLowerCase()

/** true si en otro eje hay un instrumento con el mismo nombre que este. */
export function hasNamesake(axes: DraftNode[], instrument: DraftNode): boolean {
    return instrument.name.trim() !== "" && axes.some((axis) => axis.children.some((other) => other.id !== instrument.id && sameName(other, instrument)))
}

/** Pone las actividades de un instrumento en los instrumentos con el mismo nombre de los otros ejes. */
export function copyActivitiesToNamesakes(axes: DraftNode[], instrumentId: string, makeId: () => string): DraftNode[] {
    const source = axes.flatMap((a) => a.children).find((i) => i.id === instrumentId)
    if (!source || source.children.length === 0) return axes

    return axes.map((axis) => ({
        ...axis,
        children: axis.children.map((other) =>
            other.id !== source.id && sameName(other, source) ? { ...other, children: cloneNodes(source.children, makeId) } : other
        ),
    }))
}
