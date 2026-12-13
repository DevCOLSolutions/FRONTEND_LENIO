// store/template-builder-store.ts
import { create } from "zustand"
import { TemplateNode, SectionNode } from "@/types/builderTemplate/template-node"
import { MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import {
    encontrarNodo,
    encontrarPadre,
    actualizarNodo,
    eliminarNodo,
    insertarNodo,
} from "@/lib/builderTemplate/template-tree"
import { createNode, clonarConNuevosIds } from "@/lib/builderTemplate/template-node-factory"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { computeLayout } from "@/types/builderTemplate/layout/layout-engine"

const MAX_HISTORY = 50

interface HistoryEntry {
    root: TemplateNode
}

interface TemplateBuilderState {
    // ---- documento en edición ----
    templateId: string | null
    versionId: string | null
    versionNumber: number | null
    isDirty: boolean



    root: TemplateNode | null

    canvas: TemplateCanvas
    variables: TemplateVariable[]

    // ---- selección e interacción ----
    selectedNodeId: string | null
    hoverNodeId: string | null
    clipboard: TemplateNode | null
    sectionModalTarget: SectionNode | null

    // ---- vista ----
    zoom: number
    showGrid: boolean

    // ---- historial ----
    history: HistoryEntry[]
    historyIndex: number

    // ---- acciones: carga ----
    loadVersion(
        version: TemplateVersion
    ): void

    resetBuilder: () => void

    // ---- acciones: selección ----
    seleccionarNodo: (id: string | null) => void
    hoverNodo: (id: string | null) => void

    agregarNodo: (parentId: string, type: Parameters<typeof createNode>[0], index?: number) => void
    agregarNodoEnPosicion: (
        parentId: string,
        type: Parameters<typeof createNode>[0],
        placement: Partial<TemplateNode["placement"]>
    ) => void
    insertarSubarbol: (
        parentId: string,
        subarbol: TemplateNode,
        placement?: Partial<TemplateNode["placement"]>
    ) => void
    actualizarPropsNodo: (id: string, props: Record<string, unknown>) => void
    actualizarStyleNodo: (id: string, style: Record<string, unknown>) => void
    actualizarPlacementNodo: (id: string, placement: Record<string, unknown>) => void
    eliminarNodoSeleccionado: () => void
    moverNodo: (
        id: string,
        row: number,
        column: number,
        nuevoParentId?: string
    ) => void

    // ---- acciones: clipboard ----
    copiarNodo: (id: string) => void
    pegarNodo: (parentId: string) => void

    // ---- acciones: página / variables ----
    actualizarPage: (
        page: Partial<TemplateCanvas["page"]>
    ) => void
    actualizarVariables: (variables: TemplateVariable[]) => void

    // ---- acciones: vista ----
    setZoom: (zoom: number) => void
    toggleGrid: () => void

    // ---- acciones: modal guardar sección ----
    abrirModalGuardarSeccion: (section: SectionNode) => void
    cerrarModalGuardarSeccion: () => void

    // ---- acciones: historial ----
    undo: () => void
    redo: () => void
    puedeDeshacer: () => boolean
    puedeRehacer: () => boolean
}

function pushHistory(state: TemplateBuilderState, nuevoRoot: TemplateNode) {
    const historyRecortado = state.history.slice(0, state.historyIndex + 1)
    const nuevoHistorial = [...historyRecortado, { root: nuevoRoot }].slice(-MAX_HISTORY)
    return {
        history: nuevoHistorial,
        historyIndex: nuevoHistorial.length - 1,
    }
}

function asegurarSeccionesEnRoot(root: TemplateNode): TemplateNode {
    if (root.type !== "section" || !root.children) return root
    const hasLooseNodes = root.children.some((c) => c.type !== "section")
    if (!hasLooseNodes) return root

    const newChildren: TemplateNode[] = []
    let looseNodes: TemplateNode[] = []

    const flushLoose = () => {
        if (looseNodes.length === 0) return
        const minRow = looseNodes.reduce((min, n) => Math.min(min, n.placement.row || 1), Infinity)
        const maxBottom = looseNodes.reduce(
            (max, n) => Math.max(max, (n.placement.row || 1) + (n.placement.rowSpan || 1) - 1),
            1
        )
        const adjusted = looseNodes.map((n) => ({
            ...n,
            placement: {
                ...n.placement,
                row: Math.max(1, (n.placement.row || 1) - minRow + 1),
            },
        }))
        const wrapperSection = createNode("section", {
            props: { name: "Contenido Principal" },
            placement: {
                row: minRow === Infinity ? 1 : minRow,
                column: 1,
                colSpan: 12,
                rowSpan: maxBottom - minRow + 1,
            },
            children: adjusted,
        })
        newChildren.push(wrapperSection)
        looseNodes = []
    }

    for (const child of root.children) {
        if (child.type === "section") {
            flushLoose()
            newChildren.push(child)
        } else {
            looseNodes.push(child)
        }
    }
    flushLoose()

    return {
        ...root,
        children: newChildren,
    }
}

export const useTemplateBuilderStore = create<TemplateBuilderState>((set, get) => ({
    templateId: null,
    versionId: null,
    versionNumber: null,
    root: null,
    canvas: {
        page: {
            tamano: "carta",
            margenes: MARGENES_DEFAULT,
        },
        grid: {
            columns: 12,
            rowHeightMm: GRID_ROW_HEIGHT_MM,
        }
    },
    variables: [],

    selectedNodeId: null,
    hoverNodeId: null,
    clipboard: null,
    sectionModalTarget: null,
    isDirty: false,
    zoom: 1,
    showGrid: true,

    abrirModalGuardarSeccion: (section) => set({ sectionModalTarget: section }),
    cerrarModalGuardarSeccion: () => set({ sectionModalTarget: null }),


    history: [],
    historyIndex: -1,

    moverNodo: (id, row, column, nuevoParentId) => {
        const { root, canvas } = get()
        if (!root) return

        const nodoActual = encontrarNodo(root, id)
        if (!nodoActual) return

        const padreActual = encontrarPadre(root, id)

        let nuevoRoot = root

        if (nuevoParentId && padreActual && padreActual.id !== nuevoParentId) {
            // Mover a otra sección contenedora
            const sinNodo = eliminarNodo(root, id)
            const nodoActualizado: TemplateNode = {
                ...nodoActual,
                placement: {
                    ...nodoActual.placement,
                    row,
                    column,
                },
            }
            nuevoRoot = insertarNodo(sinNodo, nuevoParentId, nodoActualizado)
        } else {
            // Mover dentro del mismo contenedor
            nuevoRoot = actualizarNodo(root, id, (node) => ({
                ...node,
                placement: {
                    ...node.placement,
                    row,
                    column,
                },
            }))
        }

        const layoutRoot = computeLayout(nuevoRoot, canvas, id)

        set((state) => ({
            root: layoutRoot,
            isDirty: true,
            ...pushHistory(state, layoutRoot),
        }))
    },

    loadVersion: (version) => {
        const normalizedRoot = asegurarSeccionesEnRoot(version.root)
        const root = computeLayout(normalizedRoot, version.canvas)

        set({
            templateId: version.templateId,
            versionId: version.id,
            versionNumber: version.versionNumber,
            root,

            canvas: structuredClone(version.canvas),

            variables: structuredClone(version.variables),


            selectedNodeId: null,
            hoverNodeId: null,


            history: [
                {
                    root
                }
            ],

            historyIndex: 0,


            isDirty: false

        })

    },

    resetBuilder: () => {
        set({
            templateId: null,
            versionId: null,
            root: null,
            canvas: {
                page: {
                    tamano: "carta",
                    margenes: MARGENES_DEFAULT,
                },
                grid: {
                    columns: 12,
                    rowHeightMm: 8,
                },
            },
            variables: [],
            selectedNodeId: null,
            hoverNodeId: null,
            clipboard: null,
            history: [],
            historyIndex: -1,
        })
    },

    seleccionarNodo: (id) => set({ selectedNodeId: id }),
    hoverNodo: (id) => set({ hoverNodeId: id }),

    agregarNodo: (parentId, type, index) => {
        const { root, canvas } = get()
        if (!root) return

        const nuevoNodo = createNode(type)
        const nuevoRoot = computeLayout(insertarNodo(root, parentId, nuevoNodo, index), canvas, nuevoNodo.id)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: nuevoNodo.id,
            isDirty: true,
            ...pushHistory(state, nuevoRoot),
        }))
    },

    agregarNodoEnPosicion: (parentId, type, placement) => {
        const { root, canvas } = get()
        if (!root) return

        const nuevoNodo = createNode(type, { placement })
        const nuevoRoot = computeLayout(insertarNodo(root, parentId, nuevoNodo), canvas, nuevoNodo.id)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: nuevoNodo.id,
            isDirty: true,
            ...pushHistory(state, nuevoRoot),
        }))
    },

    insertarSubarbol: (parentId, subarbol, placement) => {
        const { root, canvas } = get()
        if (!root) return

        const nuevoNodo = clonarConNuevosIds(subarbol)
        const parentNode = encontrarNodo(root, parentId)

        if (placement) {
            nuevoNodo.placement = {
                ...nuevoNodo.placement,
                ...placement,
            }
        } else if (parentNode && parentNode.type === "section" && parentNode.children.length > 0) {
            // Colocar automáticamente debajo de los componentes existentes si se inserta por click
            const maxBottom = parentNode.children.reduce((max, child) => {
                const bottom = (child.placement?.row || 1) + (child.placement?.rowSpan || 1)
                return Math.max(max, bottom)
            }, 1)
            nuevoNodo.placement = {
                ...nuevoNodo.placement,
                row: maxBottom,
                column: 1,
            }
        }

        const nuevoRoot = computeLayout(insertarNodo(root, parentId, nuevoNodo), canvas, nuevoNodo.id)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: nuevoNodo.id,
            isDirty: true,
            ...pushHistory(state, nuevoRoot),
        }))
    },

    // store/builderTemplate/template-builder-store.ts

    actualizarPropsNodo: (id, props) => {
        const { root } = get()
        if (!root) return

        const nuevoRoot = actualizarNodo(root, id, (node) => ({
            ...node,
            props: { ...node.props, ...props },
        } as TemplateNode))

        set((state) => ({ root: nuevoRoot, isDirty: true, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarStyleNodo: (id, style) => {
        const { root } = get()
        if (!root) return

        const nuevoRoot = actualizarNodo(root, id, (node) => ({
            ...node,
            style: { ...node.style, ...style },
        }))

        set((state) => ({ root: nuevoRoot, isDirty: true, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarPlacementNodo: (id, placement) => {
        const { root, canvas } = get()
        if (!root) return

        const nuevoRoot = computeLayout(actualizarNodo(root, id, (node) => ({
            ...node,
            placement: {
                ...node.placement,
                ...placement,
            },
        })), canvas, id)

        set((state) => ({
            root: nuevoRoot,
            isDirty: true,
            ...pushHistory(state, nuevoRoot),
        }))
    },

    eliminarNodoSeleccionado: () => {
        const { root, selectedNodeId, canvas } = get()
        if (!root || !selectedNodeId) return

        const nuevoRoot = computeLayout(eliminarNodo(root, selectedNodeId), canvas)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: null,
            isDirty: true,
            ...pushHistory(state, nuevoRoot),
        }))
    },



    copiarNodo: (id) => {
        const { root } = get()
        if (!root) return
        const nodo = encontrarNodo(root, id)
        if (nodo) set({ clipboard: nodo })
    },

    pegarNodo: (parentId) => {
        const { root, clipboard, canvas } = get()
        if (!root || !clipboard) return

        const copia = clonarConNuevosIds(clipboard) // ← antes: regenerarIds(clipboard)
        const nuevoRoot = computeLayout(insertarNodo(root, parentId, copia), canvas)

        set((state) => ({ root: nuevoRoot, isDirty: true, selectedNodeId: copia.id, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarPage: (page) => {
        set((state) => ({
            canvas: {
                ...state.canvas,
                page: {
                    ...state.canvas.page,
                    ...page,
                },
            },
            isDirty: true,
        }))
    },

    actualizarVariables: (variables) => set({ variables, isDirty: true }),

    setZoom: (zoom) => set({ zoom: Math.min(2, Math.max(0.25, zoom)) }),
    toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

    undo: () => {
        const { history, historyIndex } = get()
        if (historyIndex <= 0) return

        const nuevoIndex = historyIndex - 1
        const entry = history[nuevoIndex]
        if (!entry) return

        set({ root: entry.root, historyIndex: nuevoIndex })
    },

    redo: () => {
        const { history, historyIndex } = get()
        if (historyIndex >= history.length - 1) return

        const nuevoIndex = historyIndex + 1
        const entry = history[nuevoIndex]
        if (!entry) return

        set({ root: entry.root, historyIndex: nuevoIndex })
    },

    puedeDeshacer: () => get().historyIndex > 0,
    puedeRehacer: () => get().historyIndex < get().history.length - 1,
}))
