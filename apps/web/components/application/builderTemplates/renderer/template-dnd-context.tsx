"use client"

import { useState } from "react"
import {
  DndContext,
  DragEndEvent,
  DragMoveEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from "@dnd-kit/core"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { encontrarNodo, encontrarPadre } from "@/lib/builderTemplate/template-tree"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { PixelGrid } from "@/types/builderTemplate/grid/pixel-grid"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import { GridEngine } from "@/types/builderTemplate/grid/grid-engine"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { LayoutGrid } from "lucide-react"
import TemplateRenderer from "./template-renderer"
import { DropContext, DropState } from "./drag-context"

interface TemplateDndContextProps {
  pixelGrid: PixelGrid
  children: React.ReactNode
}

const DROP_STATE_INICIAL: DropState = {
  activeId: null,
  targetRow: null,
  targetColumn: null,
  targetSectionId: null,
  rowSpan: 1,
  colSpan: 1,
  requiredRowSpan: null,
}

function getDefaultSpans(tipo: TemplateNodeType) {
  switch (tipo) {
    case "image":
      return { colSpan: 3, rowSpan: 6 } // Logo / foto institucional (3 cols x 6 filas = 30mm)
    case "qr":
      return { colSpan: 3, rowSpan: 5 } // Código QR compacto
    case "input":
      return { colSpan: 6, rowSpan: 4 } // Campo de texto (4 filas = 20mm)
    case "date":
      return { colSpan: 3, rowSpan: 4 } // Selector de fecha (4 filas = 20mm)
    case "checkbox":
      return { colSpan: 4, rowSpan: 2 } // Casilla de verificación compacta
    case "signature":
      return { colSpan: 6, rowSpan: 5 } // Firma (2 por fila)
    case "textarea":
      return { colSpan: 12, rowSpan: 4 } // Área de texto amplia
    case "title":
      return { colSpan: 12, rowSpan: 2 } // Título principal
    case "subtitle":
      return { colSpan: 12, rowSpan: 2 } // Subtítulo
    case "text":
      return { colSpan: 12, rowSpan: 2 } // Texto normal
    case "table":
      return { colSpan: 12, rowSpan: 8 } // Tabla de criterios / notas
    case "section":
      return { colSpan: 12, rowSpan: 3 } // Sección contenedor inicial
    case "divider":
      return { colSpan: 12, rowSpan: 1 }
    case "spacer":
      return { colSpan: 12, rowSpan: 1 }
    case "pageBreak":
      return { colSpan: 12, rowSpan: 1 }
    case "codigoNumeracion":
      return { colSpan: 4, rowSpan: 2 }
    default:
      return { colSpan: 6, rowSpan: 3 }
  }
}

export default function TemplateDndContext({
  children,
  pixelGrid,
}: TemplateDndContextProps) {
  const root = useTemplateBuilderStore((s) => s.root)
  const canvas = useTemplateBuilderStore((s) => s.canvas)
  const zoom = useTemplateBuilderStore((s) => s.zoom)
  const moverNodo = useTemplateBuilderStore((s) => s.moverNodo)
  const agregarNodoEnPosicion = useTemplateBuilderStore((s) => s.agregarNodoEnPosicion)
  const insertarSubarbol = useTemplateBuilderStore((s) => s.insertarSubarbol)

  const [dropState, setDropState] = useState<DropState>(DROP_STATE_INICIAL)
  const [activePaletteTipo, setActivePaletteTipo] = useState<TemplateNodeType | null>(null)
  const [activeLibraryItem, setActiveLibraryItem] = useState<ComponentLibraryItem | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const isPalette = Boolean(event.active.data.current?.isPaletteItem)
    const tipo = isPalette ? (event.active.data.current?.tipo as TemplateNodeType) : null
    const isLibrary = Boolean(event.active.data.current?.isLibraryItem)
    const libItem = isLibrary ? (event.active.data.current?.libraryItem as ComponentLibraryItem) : null

    setActivePaletteTipo(tipo)
    setActiveLibraryItem(libItem)

    let initialRowSpan = 1
    let initialColSpan = 1

    if (isPalette && tipo) {
      const spans = getDefaultSpans(tipo)
      initialColSpan = spans.colSpan
      initialRowSpan = spans.rowSpan
    } else if (isLibrary && libItem) {
      initialColSpan = libItem.rootNode.placement?.colSpan || 12
      initialRowSpan = libItem.rootNode.placement?.rowSpan || 6
    } else if (root) {
      const node = encontrarNodo(root, String(event.active.id))
      if (node) {
        initialColSpan = node.placement.colSpan || 1
        initialRowSpan = node.placement.rowSpan || 1
      }
    }

    setDropState({
      activeId: String(event.active.id),
      targetRow: null,
      targetColumn: null,
      targetSectionId: null,
      rowSpan: initialRowSpan,
      colSpan: initialColSpan,
      requiredRowSpan: null,
    })
  }

  const handleDragMove = (event: DragMoveEvent) => {
    if (!dropState.activeId) return

    if (!event.over) {
      setDropState((prev) => ({
        ...prev,
        targetRow: null,
        targetColumn: null,
        targetSectionId: null,
      }))
      return
    }

    const clientX = (event.activatorEvent as MouseEvent)?.clientX + event.delta.x
    const clientY = (event.activatorEvent as MouseEvent)?.clientY + event.delta.y

    const overRect = event.over.rect
    const effectiveZoom = zoom || 1
    const relX = (clientX - overRect.left) / effectiveZoom
    const relY = (clientY - overRect.top) / effectiveZoom

    const colWidthPx =
      pixelGrid.columnWidthPx > 0
        ? pixelGrid.columnWidthPx
        : overRect.width / effectiveZoom / pixelGrid.columns
    const rowHeightPx = pixelGrid.rowHeightPx > 0 ? pixelGrid.rowHeightPx : 18.9

    const targetColumn = Math.max(
      1,
      Math.min(pixelGrid.columns - dropState.colSpan + 1, Math.floor(relX / colWidthPx) + 1)
    )
    const targetRow = Math.max(1, Math.floor(relY / rowHeightPx) + 1)

    setDropState((prev) => ({
      ...prev,
      targetRow,
      targetColumn,
      targetSectionId: String(event.over?.id),
      requiredRowSpan: targetRow + prev.rowSpan - 1,
    }))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { activeId, targetRow, targetColumn, colSpan, rowSpan } = dropState
    const isPalette = Boolean(event.active.data.current?.isPaletteItem)
    const tipo = isPalette ? (event.active.data.current?.tipo as TemplateNodeType) : null
    const isLibrary = Boolean(event.active.data.current?.isLibraryItem)
    const libItem = isLibrary ? (event.active.data.current?.libraryItem as ComponentLibraryItem) : null

    if (targetRow !== null && targetColumn !== null && root) {
      const overData = event.over?.data?.current as
        | { pageIndex?: number; isRootPage?: boolean }
        | undefined
      const pageIndex = overData?.pageIndex ?? 0
      const isRootPage = Boolean(overData?.isRootPage)
      const rowsPerPage = GridEngine.create(canvas).totalRows

      const globalRow = isRootPage ? targetRow + pageIndex * rowsPerPage : targetRow

      if (isPalette && tipo) {
        if (tipo === "section") {
          agregarNodoEnPosicion(root.id, "section", {
            column: 1,
            row: globalRow,
            colSpan: 12,
            rowSpan: Math.max(3, rowSpan),
          })
        } else {
          // Bloque de contenido (input, title, table, etc.): DEBE estar dentro de una sección
          const overNode = !isRootPage && event.over ? encontrarNodo(root, String(event.over.id)) : null
          let seccionDestinoId: string | null = null
          let localRow = globalRow

          if (overNode) {
            if (overNode.type === "section" && overNode.id !== root.id) {
              seccionDestinoId = overNode.id
              localRow = targetRow
            } else {
              const padre = encontrarPadre(root, overNode.id)
              if (padre && padre.type === "section" && padre.id !== root.id) {
                seccionDestinoId = padre.id
                localRow = targetRow
              }
            }
          }

          // Si cayó en la página abierta (root), comprobar si intersecta con alguna sección existente
          if (!seccionDestinoId && root.type === "section" && Array.isArray(root.children)) {
            const seccionesExistentes = root.children.filter((c) => c.type === "section")
            const intersectada = seccionesExistentes.find((sec) => {
              const secStart = sec.placement.row || 1
              const secEnd = secStart + (sec.placement.rowSpan || 1) - 1
              return globalRow >= secStart && globalRow <= secEnd
            })
            if (intersectada) {
              seccionDestinoId = intersectada.id
              localRow = Math.max(1, globalRow - (intersectada.placement.row || 1) + 1)
            }
          }

          if (seccionDestinoId) {
            agregarNodoEnPosicion(seccionDestinoId, tipo, {
              column: targetColumn,
              row: localRow,
              colSpan,
              rowSpan,
            })
          } else {
            // No existe ninguna sección en esa posición: se crea una sección automáticamente
            const nuevaSeccion = createNode("section", {
              props: { name: "Sección" },
              placement: {
                row: globalRow,
                column: 1,
                colSpan: 12,
                rowSpan: Math.max(2, rowSpan),
              },
              children: [
                createNode(tipo, {
                  placement: {
                    row: 1,
                    column: targetColumn,
                    colSpan,
                    rowSpan,
                  },
                }),
              ],
            })
            insertarSubarbol(root.id, nuevaSeccion)
          }
        }
      } else if (isLibrary && libItem) {
        insertarSubarbol(root.id, libItem.rootNode, {
          column: 1,
          row: globalRow,
          colSpan: 12,
          rowSpan: libItem.rootNode.placement.rowSpan,
        })
      } else if (activeId) {
        const activeNode = encontrarNodo(root, activeId)
        if (activeNode) {
          const overNode = !isRootPage && event.over ? encontrarNodo(root, String(event.over.id)) : null
          let seccionDestinoId: string | null = null
          let localRow = targetRow

          if (overNode) {
            if (overNode.type === "section" && overNode.id !== root.id) {
              seccionDestinoId = overNode.id
              localRow = targetRow
            } else {
              const padre = encontrarPadre(root, overNode.id)
              if (padre && padre.type === "section" && padre.id !== root.id) {
                seccionDestinoId = padre.id
                localRow = targetRow
              }
            }
          }

          // Si cayó en el canvas o no se detectó sección directamente, buscar si intersecta alguna sección existente
          if (!seccionDestinoId && root.type === "section" && Array.isArray(root.children)) {
            const seccionesExistentes = root.children.filter((c) => c.type === "section")
            const intersectada = seccionesExistentes.find((sec) => {
              const secStart = sec.placement.row || 1
              const secEnd = secStart + (sec.placement.rowSpan || 1) - 1
              return globalRow >= secStart && globalRow <= secEnd
            })
            if (intersectada) {
              seccionDestinoId = intersectada.id
              localRow = Math.max(1, globalRow - (intersectada.placement.row || 1) + 1)
            }
          }

          const padreActual = encontrarPadre(root, activeId)
          const finalParentId = seccionDestinoId || padreActual?.id
          if (finalParentId && finalParentId !== root.id) {
            moverNodo(activeId, localRow, targetColumn, finalParentId)
          } else {
            moverNodo(activeId, globalRow, targetColumn, root.id)
          }
        }
      }
    }

    setDropState(DROP_STATE_INICIAL)
    setActivePaletteTipo(null)
    setActiveLibraryItem(null)
  }

  const activeNode =
    dropState.activeId && root && !activePaletteTipo && !activeLibraryItem
      ? encontrarNodo(root, dropState.activeId)
      : null

  const paletteDefinition = activePaletteTipo
    ? TEMPLATE_NODE_DEFINITIONS[activePaletteTipo]
    : null
  const PaletteIcon = paletteDefinition?.icon

  return (
    <DropContext.Provider
      value={{
        dropState,
        setDropState,
      }}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
      >
        {children}

        <DragOverlay dropAnimation={null}>
          {/* Vista previa al arrastrar desde el sidebar (paleta de bloques simples) */}
          {activePaletteTipo && paletteDefinition && PaletteIcon && (
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white rounded-xl shadow-2xl border-2 border-primary text-xs font-semibold text-slate-900 pointer-events-none select-none scale-105">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <PaletteIcon className="size-4" />
              </div>
              <div className="flex flex-col">
                <span>{paletteDefinition.displayName}</span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  {dropState.colSpan} cols × {dropState.rowSpan} filas
                </span>
              </div>
            </div>
          )}

          {/* Vista previa al arrastrar sección completa desde la biblioteca */}
          {activeLibraryItem && (
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white rounded-xl shadow-2xl border-2 border-primary text-xs font-semibold text-slate-900 pointer-events-none select-none scale-105">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <LayoutGrid className="size-4" />
              </div>
              <div className="flex flex-col">
                <span>{activeLibraryItem.nombre}</span>
                <span className="text-[10px] text-muted-foreground font-normal">
                  Sección ({dropState.colSpan} cols × {dropState.rowSpan} filas)
                </span>
              </div>
            </div>
          )}

          {/* Vista previa al arrastrar un nodo existente sobre el lienzo */}
          {activeNode && (
            <div
              style={{
                width: activeNode.placement.colSpan * (pixelGrid.columnWidthPx || 50),
                height: activeNode.placement.rowSpan * (pixelGrid.rowHeightPx || 19),
              }}
              className="opacity-85 bg-white ring-2 ring-primary rounded-md shadow-2xl overflow-hidden p-1.5 pointer-events-none"
            >
              <TemplateRenderer node={activeNode} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </DropContext.Provider>
  )
}