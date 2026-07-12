// store/template-builder-store.ts
import { create } from "zustand"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplatePage, MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import {
    encontrarNodo,
    actualizarNodo,
    eliminarNodo,
    insertarNodo,
} from "@/lib/builderTemplate/template-tree"
import { createNode, clonarConNuevosIds } from "@/lib/builderTemplate/template-node-factory"

const MAX_HISTORY = 50

interface HistoryEntry {
    root: TemplateNode
}

interface TemplateBuilderState {
    // ---- documento en edición ----
    templateId: string | null
    versionId: string | null
    root: TemplateNode | null
    page: TemplatePage
    variables: TemplateVariable[]

    // ---- selección e interacción ----
    selectedNodeId: string | null
    hoverNodeId: string | null
    clipboard: TemplateNode | null

    // ---- vista ----
    zoom: number
    showGrid: boolean

    // ---- historial ----
    history: HistoryEntry[]
    historyIndex: number

    // ---- acciones: carga ----
    cargarVersion: (input: {
        templateId: string
        versionId: string
        root: TemplateNode
        page: TemplatePage
        variables: TemplateVariable[]
    }) => void
    resetBuilder: () => void

    // ---- acciones: selección ----
    seleccionarNodo: (id: string | null) => void
    hoverNodo: (id: string | null) => void

    // ---- acciones: árbol ----
    agregarNodo: (parentId: string, type: Parameters<typeof createNode>[0], index?: number) => void
    actualizarPropsNodo: (id: string, props: Record<string, unknown>) => void
    actualizarStyleNodo: (id: string, style: Record<string, unknown>) => void
    actualizarLayoutNodo: (id: string, layout: Record<string, unknown>) => void
    eliminarNodoSeleccionado: () => void
    moverNodo: (id: string, nuevoParentId: string, index: number) => void

    // ---- acciones: clipboard ----
    copiarNodo: (id: string) => void
    pegarNodo: (parentId: string) => void

    // ---- acciones: página / variables ----
    actualizarPage: (page: Partial<TemplatePage>) => void
    actualizarVariables: (variables: TemplateVariable[]) => void

    // ---- acciones: vista ----
    setZoom: (zoom: number) => void
    toggleGrid: () => void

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

export const useTemplateBuilderStore = create<TemplateBuilderState>((set, get) => ({
    templateId: null,
    versionId: null,
    root: null,
    page: { tamano: "carta", margenes: MARGENES_DEFAULT },
    variables: [],

    selectedNodeId: null,
    hoverNodeId: null,
    clipboard: null,

    zoom: 1,
    showGrid: true,

    history: [],
    historyIndex: -1,

    cargarVersion: ({ templateId, versionId, root, page, variables }) => {
        set({
            templateId,
            versionId,
            root,
            page,
            variables,
            selectedNodeId: null,
            hoverNodeId: null,
            history: [{ root }],
            historyIndex: 0,
        })
    },

    resetBuilder: () => {
        set({
            templateId: null,
            versionId: null,
            root: null,
            page: { tamano: "carta", margenes: MARGENES_DEFAULT },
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
        const { root } = get()
        if (!root) return

        const nuevoNodo = createNode(type)
        const nuevoRoot = insertarNodo(root, parentId, nuevoNodo, index)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: nuevoNodo.id,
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

        set((state) => ({ root: nuevoRoot, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarStyleNodo: (id, style) => {
        const { root } = get()
        if (!root) return

        const nuevoRoot = actualizarNodo(root, id, (node) => ({
            ...node,
            style: { ...node.style, ...style },
        }))

        set((state) => ({ root: nuevoRoot, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarLayoutNodo: (id, layout) => {
        const { root } = get()
        if (!root) return

        const nuevoRoot = actualizarNodo(root, id, (node) => ({
            ...node,
            layout: { ...node.layout, ...layout },
        }))

        set((state) => ({ root: nuevoRoot, ...pushHistory(state, nuevoRoot) }))
    },

    eliminarNodoSeleccionado: () => {
        const { root, selectedNodeId } = get()
        if (!root || !selectedNodeId) return

        const nuevoRoot = eliminarNodo(root, selectedNodeId)

        set((state) => ({
            root: nuevoRoot,
            selectedNodeId: null,
            ...pushHistory(state, nuevoRoot),
        }))
    },

    moverNodo: (id, nuevoParentId, index) => {
        const { root } = get()
        if (!root) return

        const nodo = encontrarNodo(root, id)
        if (!nodo) return

        const sinNodo = eliminarNodo(root, id)
        const nuevoRoot = insertarNodo(sinNodo, nuevoParentId, nodo, index)

        set((state) => ({ root: nuevoRoot, ...pushHistory(state, nuevoRoot) }))
    },

    copiarNodo: (id) => {
        const { root } = get()
        if (!root) return
        const nodo = encontrarNodo(root, id)
        if (nodo) set({ clipboard: nodo })
    },

    pegarNodo: (parentId) => {
        const { root, clipboard } = get()
        if (!root || !clipboard) return

        const copia = clonarConNuevosIds(clipboard) // ← antes: regenerarIds(clipboard)
        const nuevoRoot = insertarNodo(root, parentId, copia)

        set((state) => ({ root: nuevoRoot, selectedNodeId: copia.id, ...pushHistory(state, nuevoRoot) }))
    },

    actualizarPage: (page) => {
        set((state) => ({ page: { ...state.page, ...page } }))
    },

    actualizarVariables: (variables) => set({ variables }),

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
