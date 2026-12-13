import { TemplateNode } from "@/types/builderTemplate/template-node"

/**
 * Calcula la cantidad mínima de filas (rowSpan de 5mm cada una)
 * que un nodo necesita según su tipo y contenido, para evitar que el texto se corte.
 */
export function calculateMinRowSpan(node: TemplateNode): number {
  switch (node.type) {
    case "title": {
      const text = node.props.value || ""
      const lines = text.split("\n").length
      return Math.max(2, lines * 2)
    }
    case "subtitle": {
      const text = node.props.value || ""
      const lines = text.split("\n").length
      return Math.max(2, lines * 2)
    }
    case "text": {
      const text = node.props.value || ""
      if (!text.trim()) return 1
      const lines = text.split("\n").length
      return Math.max(1, lines)
    }
    case "textarea": {
      const rows = node.props.rows ?? 3
      return Math.max(3, rows + 1)
    }
    case "table": {
      const rows = node.props.filasIniciales ?? 2
      const headerRow = node.props.mostrarEncabezado ? 1 : 0
      return Math.max(2, rows + headerRow)
    }
    case "signature": {
      return 4
    }
    case "image": {
      return 3
    }
    case "qr": {
      return 3
    }
    case "input":
    case "date": {
      return 4 // Mínimo 4 filas para bloques con campos de texto y fecha
    }
    case "checkbox": {
      return 1
    }
    case "spacer": {
      return 1
    }
    case "divider": {
      return 1
    }
    case "section": {
      const section = node as { children?: TemplateNode[] }
      if (!section.children || section.children.length === 0) return 3
      const maxChildBottom = section.children.reduce((max: number, child: TemplateNode) => {
        const bottom = (child.placement.row || 1) + (child.placement.rowSpan || 1) - 1
        return Math.max(max, bottom)
      }, 1)
      return Math.max(1, maxChildBottom)
    }
    default:
      return 1
  }
}

/**
 * Calcula la cantidad mínima de columnas (de 1 a 12) que un nodo necesita
 * para ser funcional y legible según su tipo.
 */
export function calculateMinColSpan(node: TemplateNode): number {
  switch (node.type) {
    case "input":
    case "date": {
      return 2 // Mínimo 2 columnas como solicitado para campos compactos y manejables
    }
    case "checkbox": {
      return 2
    }
    case "image":
    case "qr": {
      return 2
    }
    case "signature": {
      return 3
    }
    case "table": {
      return 4
    }
    case "textarea": {
      return 3
    }
    case "title":
    case "subtitle": {
      return 2
    }
    default:
      return 1
  }
}

/**
 * Comprueba si dos áreas rectangulares en la cuadrícula colisionan.
 */
export function nodesOverlap(
  a: { row: number; column: number; rowSpan: number; colSpan: number },
  b: { row: number; column: number; rowSpan: number; colSpan: number }
): boolean {
  const colOverlap =
    Math.max(a.column, b.column) <=
    Math.min(a.column + a.colSpan - 1, b.column + b.colSpan - 1)

  const rowOverlap =
    Math.max(a.row, b.row) <=
    Math.min(a.row + a.rowSpan - 1, b.row + b.rowSpan - 1)

  return colOverlap && rowOverlap
}

/**
 * Resuelve colisiones entre nodos hijos de una sección:
 * - El nodo prioritario (priorityNodeId) mantiene fijada su posición deseada.
 * - Todos los demás nodos se acomodan respetando su orden vertical; si alguno
 *   colisiona con el prioritario o con un nodo previo, se desplaza en cascada hacia abajo.
 * - Ningún nodo se sobrepone a otro.
 */
export function resolveCollisions(
  children: TemplateNode[],
  priorityNodeId?: string,
  totalColumns: number = 12
): TemplateNode[] {
  if (children.length <= 1) return children

  // Clonar nodos y garantizar bounds de columnas y altura mínima
  const nodes = children.map((c) => {
    const minColSpan = calculateMinColSpan(c)
    const colSpan = Math.min(totalColumns, Math.max(minColSpan, c.placement.colSpan || minColSpan))
    const column = Math.max(1, Math.min(totalColumns - colSpan + 1, c.placement.column))
    const minRowSpan = calculateMinRowSpan(c)
    const rowSpan = Math.max(minRowSpan, c.placement.rowSpan || 1)
    const row = Math.max(1, c.placement.row || 1)

    return {
      ...c,
      placement: {
        ...c.placement,
        column,
        colSpan,
        row,
        rowSpan,
      },
    }
  })

  const placed: TemplateNode[] = []

  // 1. Si hay un nodo prioritario, fijarlo primero
  if (priorityNodeId) {
    const priorityIndex = nodes.findIndex((n) => n.id === priorityNodeId)
    if (priorityIndex !== -1) {
      const [priorityNode] = nodes.splice(priorityIndex, 1)
      if (priorityNode) {
        placed.push(priorityNode)
      }
    }
  }

  // 2. Ordenar los nodos restantes de arriba a abajo, de izquierda a derecha
  nodes.sort((a, b) => {
    if (a.placement.row !== b.placement.row) {
      return a.placement.row - b.placement.row
    }
    return a.placement.column - b.placement.column
  })

  // 3. Colocar cada nodo resolviendo cualquier colisión con los ya colocados
  for (const node of nodes) {
    let candidate = { ...node }
    let hasConflict = true

    // Si colisiona con algún nodo ya fijado, empujar candidate hacia abajo
    while (hasConflict) {
      hasConflict = false
      for (const fixed of placed) {
        if (nodesOverlap(candidate.placement, fixed.placement)) {
          // Desplazar candidate a la fila inmediatamente posterior a fixed (+1 si son secciones para no solapar la pestaña flotante)
          const buffer = (candidate.type === "section" || fixed.type === "section") ? 1 : 0
          candidate = {
            ...candidate,
            placement: {
              ...candidate.placement,
              row: fixed.placement.row + fixed.placement.rowSpan + buffer,
            },
          }
          hasConflict = true
          break
        }
      }
    }

    placed.push(candidate)
  }

  // Devolver en el orden original de IDs para no romper referencias
  const orderMap = new Map(children.map((c, i) => [c.id, i]))
  placed.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0))

  return placed
}
