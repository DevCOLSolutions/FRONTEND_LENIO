"use client"

import { useEffect } from "react"
import { useShallow } from "zustand/react/shallow"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import { Button } from "@workspace/ui/components/button"

export default function TemplateBuilderTestContainer() {
    const {
        root,
        selectedNodeId,
        loadVersion,
        agregarNodo,
        actualizarPropsNodo,
        eliminarNodoSeleccionado,
        seleccionarNodo,
        copiarNodo,
        pegarNodo,
        undo,
        redo,
        puedeDeshacer,
        puedeRehacer,
    } = useTemplateBuilderStore(
        useShallow((s) => ({
            root: s.root,
            selectedNodeId: s.selectedNodeId,
            loadVersion: s.loadVersion,
            agregarNodo: s.agregarNodo,
            actualizarPropsNodo: s.actualizarPropsNodo,
            eliminarNodoSeleccionado: s.eliminarNodoSeleccionado,
            seleccionarNodo: s.seleccionarNodo,
            copiarNodo: s.copiarNodo,
            pegarNodo: s.pegarNodo,
            undo: s.undo,
            redo: s.redo,
            puedeDeshacer: s.puedeDeshacer,
            puedeRehacer: s.puedeRehacer,
        }))
    )

    // Carga un árbol inicial vacío (solo section raíz) al montar
    useEffect(() => {
        if (root) return
        const raiz = createNode("section")
        loadVersion({
            id: "test_version",
            templateId: "test_tpl",
            versionNumber: 1,
            status: "draft",
            root: raiz,
            canvas: {
                page: { tamano: "carta", margenes: MARGENES_DEFAULT },
                grid: { columns: 12, rowHeightMm: 5 },
            },
            variables: [],
            createdAt: new Date().toISOString(),
            createdBy: "test_usr",
        })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    if (!root) return <p className="p-6">Cargando...</p>

    return (
        <div className="flex h-screen">
            {/* Controles */}
            <div className="w-72 border-r p-4 flex flex-col gap-2 overflow-y-auto">
                <p className="text-xs font-medium text-muted-foreground uppercase">Agregar nodo (a la raíz)</p>
                <Button size="sm" onClick={() => agregarNodo(root.id, "title")}>+ Title</Button>
                <Button size="sm" onClick={() => agregarNodo(root.id, "text")}>+ Text</Button>
                <Button size="sm" onClick={() => agregarNodo(root.id, "input")}>+ Input</Button>
                <Button size="sm" onClick={() => agregarNodo(root.id, "section")}>+ Section (anidada)</Button>
                <Button size="sm" onClick={() => agregarNodo(root.id, "table")}>+ Table</Button>

                <hr className="my-2" />

                <p className="text-xs font-medium text-muted-foreground uppercase">Nodo seleccionado</p>
                <p className="text-xs break-all">{selectedNodeId ?? "(ninguno)"}</p>

                <Button
                    size="sm"
                    variant="outline"
                    disabled={!selectedNodeId}
                    onClick={() => selectedNodeId && actualizarPropsNodo(selectedNodeId, { value: "Editado " + Date.now() })}
                >
                    Editar props (value)
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={!selectedNodeId}
                    onClick={() => selectedNodeId && copiarNodo(selectedNodeId)}
                >
                    Copiar
                </Button>
                <Button size="sm" variant="outline" onClick={() => pegarNodo(root.id)}>
                    Pegar en raíz
                </Button>
                <Button
                    size="sm"
                    variant="destructive"
                    disabled={!selectedNodeId}
                    onClick={eliminarNodoSeleccionado}
                >
                    Eliminar seleccionado
                </Button>

                <hr className="my-2" />

                <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={!puedeDeshacer()} onClick={undo}>
                        Undo
                    </Button>
                    <Button size="sm" variant="outline" disabled={!puedeRehacer()} onClick={redo}>
                        Redo
                    </Button>
                </div>
            </div>

            {/* Árbol visual simplificado + JSON crudo */}
            <div className="flex-1 flex overflow-hidden">
                <div className="w-1/2 p-4 overflow-y-auto border-r">
                    <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Árbol (clic para seleccionar)</p>
                    <TreeNode node={root} depth={0} selectedId={selectedNodeId} onSelect={seleccionarNodo} />
                </div>
                <div className="w-1/2 p-4 overflow-y-auto">
                    <p className="text-xs font-medium text-muted-foreground uppercase mb-2">JSON</p>
                    <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(root, null, 2)}</pre>
                </div>
            </div>
        </div>
    )
}

function TreeNode({
    node,
    depth,
    selectedId,
    onSelect,
}: {
    node: import("@/types/builderTemplate/template-node").TemplateNode
    depth: number
    selectedId: string | null
    onSelect: (id: string) => void
}) {
    return (
        <div style={{ marginLeft: depth * 16 }}>
            <button
                onClick={() => onSelect(node.id)}
                className={`text-left text-sm block px-2 py-1 rounded ${selectedId === node.id ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    }`}
            >
                {node.type} <span className="text-muted-foreground">({node.id.slice(0, 6)})</span>
            </button>
            {node.type === "section" &&
                node.children.map((child) => (
                    <TreeNode key={child.id} node={child} depth={depth + 1} selectedId={selectedId} onSelect={onSelect} />
                ))}
        </div>
    )
}