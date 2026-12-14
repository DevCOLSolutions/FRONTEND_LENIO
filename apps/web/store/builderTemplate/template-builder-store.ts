// store/template-builder-store.ts
import { create } from "zustand"
import { TemplateNode, SectionNode } from "@/types/builderTemplate/template-node"
import { MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { encontrarNodo, actualizarNodo } from "@/lib/builderTemplate/template-tree"
import { createNode, clonarConNuevosIds } from "@/lib/builderTemplate/template-node-factory"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { ensureFlowRoot, subtreeToRows } from "@/lib/builderTemplate/flow/flow-migration"
import {
    insertLeaf,
    insertRows,
    isLeaf,
    locateLeaf,
    moveLeaf,
    removeNode,
    setCellSpan,
    type DropTarget,
} from "@/lib/builderTemplate/flow/flow-tree"
import type { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { GridEngine } from "@/types/builderTemplate/grid/grid-engine"
import { imageSizeInGrid, type ImageSize } from "@/lib/builderTemplate/image-sizing"

const MAX_HISTORY = 50

interface HistoryEntry {
    root: SectionNode
}

const EMPTY_CANVAS: TemplateCanvas = {
    layout: "flow",
    page: {
        tamano: "carta",
        margenes: MARGENES_DEFAULT,
    },
    grid: {
        columns: 12,
        rowHeightMm: GRID_ROW_HEIGHT_MM,
    },
}

interface TemplateBuilderState {
    // ---- documento en edición ----
    templateId: string | null
    versionId: string | null
    versionNumber: number | null
    isDirty: boolean

    root: SectionNode | null

    canvas: TemplateCanvas
    variables: TemplateVariable[]

    // ---- selección e interacción ----
    selectedNodeId: string | null
    hoverNodeId: string | null
    clipboard: TemplateNode | null
    sectionModalTarget: SectionNode | null

    // ---- vista ----
    zoom: number
    /** `fit`: la hoja se ajusta sola al ancho disponible; `manual`: el usuario eligió el zoom. */
    zoomMode: "fit" | "manual"
    /** Hojas en que queda repartido el documento; lo publica el lienzo al paginar. */
    pageCount: number

    // ---- historial ----
    history: HistoryEntry[]
    historyIndex: number

    // ---- acciones: carga ----
    loadVersion(version: TemplateVersion): void
    /** Tras guardar en el servidor: conserva selección e historial y solo quita la marca de cambios sin guardar. */
    marcarGuardado: (version: Pick<TemplateVersion, "id" | "versionNumber">, rootGuardado?: TemplateNode) => void
    resetBuilder: () => void

    // ---- acciones: selección ----
    seleccionarNodo: (id: string | null) => void
    hoverNodo: (id: string | null) => void

    // ---- acciones: contenido ----
    /** Agrega un bloque nuevo del tipo indicado. Sin destino, va al final (o debajo del bloque seleccionado). */
    insertarBloque: (type: TemplateNodeType, target?: DropTarget, props?: Record<string, unknown>) => void
    /** Agrega un bloque Imagen de la galería con el ancho y el alto de la imagen (reducida si no cabe en la hoja). */
    insertarImagen: (image: ImageSize & { id: string }, target?: DropTarget) => void
    /** Ajusta un bloque Imagen existente al tamaño real de la imagen que muestra. */
    ajustarImagenATamano: (nodeId: string, image: ImageSize) => void
    /** Inserta un subárbol (por ejemplo, de la biblioteca) como filas nuevas. */
    insertarSubarbol: (subarbol: TemplateNode, target?: DropTarget) => void
    moverBloque: (id: string, target: DropTarget) => void
    /** Cambia el ancho de una columna sin tocar el historial; se confirma con `confirmarCambio` al soltar. */
    cambiarAnchoColumna: (cellId: string, span: number) => void
    confirmarCambio: () => void
    actualizarPropsNodo: (id: string, props: Record<string, unknown>) => void
    actualizarStyleNodo: (id: string, style: Record<string, unknown>, opciones?: { historial?: boolean }) => void
    actualizarPlacementNodo: (id: string, placement: Record<string, unknown>) => void
    eliminarNodoSeleccionado: () => void
    eliminarFila: (rowId: string) => void

    // ---- acciones: clipboard ----
    copiarNodo: (id: string) => void
    pegarNodo: () => void
    duplicarNodo: (id: string) => void

    // ---- acciones: página / variables ----
    actualizarPage: (page: Partial<TemplateCanvas["page"]>) => void
    actualizarVariables: (variables: TemplateVariable[]) => void

    // ---- acciones: vista ----
    setZoom: (zoom: number) => void
    setFitZoom: (zoom: number) => void
    ajustarAlAncho: () => void
    setPageCount: (count: number) => void

    // ---- acciones: modal guardar sección ----
    abrirModalGuardarSeccion: (section: SectionNode) => void
    cerrarModalGuardarSeccion: () => void

    // ---- acciones: historial ----
    undo: () => void
    redo: () => void
    puedeDeshacer: () => boolean
    puedeRehacer: () => boolean
}

function pushHistory(state: TemplateBuilderState, nuevoRoot: SectionNode) {
    const historyRecortado = state.history.slice(0, state.historyIndex + 1)
    const nuevoHistorial = [...historyRecortado, { root: nuevoRoot }].slice(-MAX_HISTORY)
    return {
        history: nuevoHistorial,
        historyIndex: nuevoHistorial.length - 1,
    }
}

/** Destino por defecto: debajo del bloque seleccionado o, si no hay, al final del documento. */
function defaultTarget(root: SectionNode, selectedId: string | null): DropTarget {
    if (selectedId && locateLeaf(root, selectedId)) return { kind: "afterRow", leafId: selectedId }
    return { kind: "end" }
}

export const useTemplateBuilderStore = create<TemplateBuilderState>((set, get) => {
    /** Aplica un cambio de la raíz y lo registra en el historial. */
    const commit = (nuevoRoot: SectionNode, extra: Partial<TemplateBuilderState> = {}) =>
        set((state) => ({ root: nuevoRoot, isDirty: true, ...extra, ...pushHistory(state, nuevoRoot) }))

    return {
        templateId: null,
        versionId: null,
        versionNumber: null,
        root: null,
        canvas: EMPTY_CANVAS,
        variables: [],

        selectedNodeId: null,
        hoverNodeId: null,
        clipboard: null,
        sectionModalTarget: null,
        isDirty: false,
        zoom: 1,
        zoomMode: "fit",
        pageCount: 1,

        abrirModalGuardarSeccion: (section) => set({ sectionModalTarget: section }),
        cerrarModalGuardarSeccion: () => set({ sectionModalTarget: null }),

        history: [],
        historyIndex: -1,

        loadVersion: (version) => {
            // Los formatos hechos en la cuadrícula antigua se convierten a filas y columnas al abrirlos.
            const root = ensureFlowRoot(version.root, version.canvas)
            set({
                templateId: version.templateId,
                versionId: version.id,
                versionNumber: version.versionNumber,
                root,
                canvas: { ...structuredClone(version.canvas), layout: "flow" },
                variables: structuredClone(version.variables),
                selectedNodeId: null,
                hoverNodeId: null,
                history: [{ root }],
                historyIndex: 0,
                isDirty: false,
            })
        },

        marcarGuardado: (version, rootGuardado) =>
            // Si se siguió editando mientras se guardaba, el documento sigue con cambios pendientes.
            set((state) => ({ versionId: version.id, versionNumber: version.versionNumber, isDirty: rootGuardado ? state.root !== rootGuardado : false })),

        resetBuilder: () => {
            set({
                templateId: null,
                versionId: null,
                root: null,
                canvas: EMPTY_CANVAS,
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

        insertarBloque: (type, target, props) => {
            const { root, selectedNodeId } = get()
            if (!root) return
            const nuevoNodo = createNode(type, props ? { props } : undefined)
            const nuevoRoot = insertLeaf(root, nuevoNodo, target ?? defaultTarget(root, selectedNodeId))
            commit(nuevoRoot, { selectedNodeId: nuevoNodo.id })
        },

        insertarImagen: (image, target) => {
            const { root, selectedNodeId, canvas } = get()
            if (!root) return
            const size = imageSizeInGrid(image, GridEngine.create(canvas).usableWidthMm)
            const nuevoNodo = createNode("image", {
                props: { fuente: "gallery", galleryImageId: image.id, src: "" },
                placement: size ? { rowSpan: size.rowSpan } : undefined,
            })
            const nuevoRoot = insertLeaf(root, nuevoNodo, target ?? defaultTarget(root, selectedNodeId), size?.colSpan)
            commit(nuevoRoot, { selectedNodeId: nuevoNodo.id })
        },

        ajustarImagenATamano: (nodeId, image) => {
            const { root, canvas } = get()
            if (!root) return
            const size = imageSizeInGrid(image, GridEngine.create(canvas).usableWidthMm)
            const location = locateLeaf(root, nodeId)
            if (!size || !location) return
            const conAncho = setCellSpan(root, location.cell.id, size.colSpan)
            const nuevoRoot = actualizarNodo(conAncho, nodeId, (node) => ({
                ...node,
                style: { ...node.style, minHeight: undefined },
                placement: { ...node.placement, rowSpan: size.rowSpan },
            })) as SectionNode
            commit(nuevoRoot)
        },

        insertarSubarbol: (subarbol, target) => {
            const { root, selectedNodeId } = get()
            if (!root) return
            const rows = subtreeToRows(clonarConNuevosIds(subarbol))
            const nuevoRoot = insertRows(root, rows, target ?? defaultTarget(root, selectedNodeId))
            commit(nuevoRoot)
        },

        moverBloque: (id, target) => {
            const { root } = get()
            if (!root) return
            const nuevoRoot = moveLeaf(root, id, target)
            if (nuevoRoot !== root) commit(nuevoRoot, { selectedNodeId: id })
        },

        cambiarAnchoColumna: (cellId, span) => {
            const { root } = get()
            if (!root) return
            set({ root: setCellSpan(root, cellId, span), isDirty: true })
        },

        confirmarCambio: () => {
            const { root } = get()
            if (!root) return
            set((state) => pushHistory(state, root))
        },

        actualizarPropsNodo: (id, props) => {
            const { root } = get()
            if (!root) return
            const nuevoRoot = actualizarNodo(root, id, (node) => ({
                ...node,
                props: { ...node.props, ...props },
            } as TemplateNode)) as SectionNode
            commit(nuevoRoot)
        },

        actualizarStyleNodo: (id, style, opciones) => {
            const { root } = get()
            if (!root) return
            const nuevoRoot = actualizarNodo(root, id, (node) => ({
                ...node,
                style: { ...node.style, ...style },
            })) as SectionNode
            if (opciones?.historial === false) set({ root: nuevoRoot, isDirty: true })
            else commit(nuevoRoot)
        },

        actualizarPlacementNodo: (id, placement) => {
            const { root } = get()
            if (!root) return
            const nuevoRoot = actualizarNodo(root, id, (node) => ({
                ...node,
                placement: { ...node.placement, ...placement },
            })) as SectionNode
            commit(nuevoRoot)
        },

        eliminarNodoSeleccionado: () => {
            const { root, selectedNodeId } = get()
            if (!root || !selectedNodeId) return
            commit(removeNode(root, selectedNodeId), { selectedNodeId: null })
        },

        eliminarFila: (rowId) => {
            const { root, selectedNodeId } = get()
            if (!root) return
            const nuevoRoot = removeNode(root, rowId)
            commit(nuevoRoot, { selectedNodeId: selectedNodeId && locateLeaf(nuevoRoot, selectedNodeId) ? selectedNodeId : null })
        },

        copiarNodo: (id) => {
            const { root } = get()
            if (!root) return
            const nodo = encontrarNodo(root, id)
            if (nodo) set({ clipboard: nodo })
        },

        pegarNodo: () => {
            const { root, clipboard, selectedNodeId } = get()
            if (!root || !clipboard) return
            const copia = clonarConNuevosIds(clipboard)
            if (isLeaf(copia)) {
                commit(insertLeaf(root, copia, defaultTarget(root, selectedNodeId)), { selectedNodeId: copia.id })
            } else {
                commit(insertRows(root, subtreeToRows(copia), defaultTarget(root, selectedNodeId)))
            }
        },

        duplicarNodo: (id) => {
            const { root } = get()
            if (!root) return
            const nodo = encontrarNodo(root, id)
            if (!nodo || !isLeaf(nodo)) return
            const copia = clonarConNuevosIds(nodo)
            commit(insertLeaf(root, copia, { kind: "leaf", leafId: id, edge: "below" }), { selectedNodeId: copia.id })
        },

        actualizarPage: (page) => {
            set((state) => ({
                canvas: { ...state.canvas, page: { ...state.canvas.page, ...page } },
                isDirty: true,
            }))
        },

        actualizarVariables: (variables) => set({ variables, isDirty: true }),

        setZoom: (zoom) => set({ zoom: Math.min(2, Math.max(0.25, zoom)), zoomMode: "manual" }),
        setFitZoom: (zoom) => set({ zoom: Math.min(1.5, Math.max(0.25, zoom)) }),
        ajustarAlAncho: () => set({ zoomMode: "fit" }),
        setPageCount: (count) => set((state) => (state.pageCount === count ? state : { pageCount: count })),

        undo: () => {
            const { history, historyIndex } = get()
            if (historyIndex <= 0) return
            const nuevoIndex = historyIndex - 1
            const entry = history[nuevoIndex]
            if (!entry) return
            set({ root: entry.root, historyIndex: nuevoIndex, isDirty: true })
        },

        redo: () => {
            const { history, historyIndex } = get()
            if (historyIndex >= history.length - 1) return
            const nuevoIndex = historyIndex + 1
            const entry = history[nuevoIndex]
            if (!entry) return
            set({ root: entry.root, historyIndex: nuevoIndex, isDirty: true })
        },

        puedeDeshacer: () => get().historyIndex > 0,
        puedeRehacer: () => get().historyIndex < get().history.length - 1,
    }
})
