"use client"

import { useState, useEffect, useMemo, useTransition } from "react"
import { LayoutGrid, Library, Search, Sparkles } from "lucide-react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import { encontrarNodo, encontrarPadre } from "@/lib/builderTemplate/template-tree"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { ComponentLibraryStorageService } from "@/lib/builderTemplate/component-library-storage-service"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import SidebarDraggableItem from "./sidebar-draggable-item"
import SidebarLibraryItem from "./sidebar-library-item"
import { Input } from "@workspace/ui/components/input"
import { sileo } from "sileo"

const GRUPOS: { titulo: string; tipos: TemplateNodeType[] }[] = [
    { titulo: "Estructura", tipos: ["section", "spacer", "divider", "pageBreak"] },
    { titulo: "Texto", tipos: ["title", "subtitle", "text", "codigoNumeracion"] },
    { titulo: "Multimedia", tipos: ["image", "qr"] },
    { titulo: "Captura", tipos: ["input", "textarea", "checkbox", "date", "signature"] },
    { titulo: "Datos", tipos: ["table"] },
]

export default function BuilderSidebar() {
    const [tab, setTab] = useState<"componentes" | "biblioteca">("componentes")
    const [searchQuery, setSearchQuery] = useState("")
    const [scopeFilter, setScopeFilter] = useState<"todos" | "system" | "personal">("todos")
    const [libraryItems, setLibraryItems] = useState<ComponentLibraryItem[]>([])
    const [, startTransition] = useTransition()

    const root = useTemplateBuilderStore((s) => s.root)
    const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
    const agregarNodo = useTemplateBuilderStore((s) => s.agregarNodo)
    const insertarSubarbol = useTemplateBuilderStore((s) => s.insertarSubarbol)

    // Cargar catálogo de biblioteca al montar y al cambiar de pestaña
    const recargarBiblioteca = () => {
        startTransition(() => {
            const items = ComponentLibraryStorageService.getItems()
            setLibraryItems(items)
        })
    }

    useEffect(() => {
        recargarBiblioteca()
    }, [tab])

    const handleAgregar = (tipo: TemplateNodeType) => {
        if (!root) return

        if (tipo === "section") {
            agregarNodo(root.id, "section")
            return
        }

        // Si es un bloque de contenido (no sección), DEBE quedar dentro de una sección
        const nodoSeleccionado = selectedNodeId ? encontrarNodo(root, selectedNodeId) : null
        let targetSectionId: string | null = null

        if (nodoSeleccionado) {
            if (nodoSeleccionado.type === "section" && nodoSeleccionado.id !== root.id) {
                targetSectionId = nodoSeleccionado.id
            } else {
                const padre = encontrarPadre(root, nodoSeleccionado.id)
                if (padre && padre.type === "section" && padre.id !== root.id) {
                    targetSectionId = padre.id
                }
            }
        }

        if (!targetSectionId && root.type === "section") {
            const secciones = root.children.filter((c) => c.type === "section")
            if (secciones.length > 0) {
                targetSectionId = secciones[secciones.length - 1]!.id
            }
        }

        if (targetSectionId) {
            agregarNodo(targetSectionId, tipo)
        } else {
            // Si no hay secciones en el lienzo, creamos una automáticamente con el bloque dentro
            const nuevaSeccion = createNode("section", {
                props: { name: "Sección 1" },
                children: [createNode(tipo)],
            })
            insertarSubarbol(root.id, nuevaSeccion)
        }
    }

    const handleInsertarBiblioteca = (item: ComponentLibraryItem) => {
        if (!root) return
        insertarSubarbol(root.id, item.rootNode)
        sileo.success({
            title: "Sección insertada",
            description: `Se agregó "${item.nombre}" al lienzo.`,
        })
    }

    const handleEliminarBiblioteca = (id: string) => {
        const ok = ComponentLibraryStorageService.deleteItem(id)
        if (ok) {
            recargarBiblioteca()
            sileo.success({
                title: "Sección eliminada",
                description: "La sección fue removida de tu biblioteca personal.",
            })
        }
    }

    // Filtrado en vivo de items de la biblioteca
    const filteredLibraryItems = useMemo(() => {
        return libraryItems.filter((item) => {
            if (scopeFilter === "system" && item.scope !== "system") return false
            if (scopeFilter === "personal" && item.scope === "system") return false

            if (!searchQuery.trim()) return true
            const query = searchQuery.toLowerCase()
            return (
                item.nombre.toLowerCase().includes(query) ||
                (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                item.category.toLowerCase().includes(query)
            )
        })
    }, [libraryItems, scopeFilter, searchQuery])

    return (
        <div className="w-72 border-r flex flex-col shrink-0 bg-background">
            <div className="flex border-b">
                <button
                    onClick={() => setTab("componentes")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                        tab === "componentes"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <LayoutGrid className="size-3.5" />
                    Componentes
                </button>
                <button
                    onClick={() => setTab("biblioteca")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
                        tab === "biblioteca"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <Library className="size-3.5" />
                    Biblioteca
                    {libraryItems.length > 0 && (
                        <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded-full bg-primary/10 text-primary font-bold">
                            {libraryItems.length}
                        </span>
                    )}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
                {tab === "componentes" ? (
                    <div className="flex flex-col gap-4">
                        {GRUPOS.map((grupo) => (
                            <div key={grupo.titulo}>
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5 px-1">
                                    {grupo.titulo}
                                </p>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {grupo.tipos.map((tipo) => {
                                        const def = TEMPLATE_NODE_DEFINITIONS[tipo]
                                        return (
                                            <SidebarDraggableItem
                                                key={tipo}
                                                tipo={tipo}
                                                displayName={def.displayName}
                                                icon={def.icon}
                                                onClick={() => handleAgregar(tipo)}
                                            />
                                        )
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {/* Buscador de la biblioteca */}
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                            <Input
                                placeholder="Buscar sección predefinida..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-8 bg-muted/40"
                            />
                        </div>

                        {/* Filtros de alcance */}
                        <div className="flex gap-1 p-0.5 bg-muted/60 rounded-lg text-[11px]">
                            <button
                                type="button"
                                onClick={() => setScopeFilter("todos")}
                                className={`flex-1 py-1 px-2 rounded-md font-medium transition-all ${
                                    scopeFilter === "todos"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                Todos
                            </button>
                            <button
                                type="button"
                                onClick={() => setScopeFilter("system")}
                                className={`flex-1 py-1 px-2 rounded-md font-medium transition-all ${
                                    scopeFilter === "system"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                Sistema
                            </button>
                            <button
                                type="button"
                                onClick={() => setScopeFilter("personal")}
                                className={`flex-1 py-1 px-2 rounded-md font-medium transition-all ${
                                    scopeFilter === "personal"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                Propias
                            </button>
                        </div>

                        {/* Lista de Secciones de Biblioteca */}
                        {filteredLibraryItems.length > 0 ? (
                            <div className="flex flex-col gap-2.5 mt-1">
                                {filteredLibraryItems.map((item) => (
                                    <SidebarLibraryItem
                                        key={item.id}
                                        item={item}
                                        onInsert={handleInsertarBiblioteca}
                                        onDelete={handleEliminarBiblioteca}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed rounded-xl mt-4 bg-muted/20">
                                <Sparkles className="size-6 text-muted-foreground/60 mb-2" />
                                <p className="text-xs font-semibold text-foreground">Sin secciones que mostrar</p>
                                <p className="text-[11px] text-muted-foreground mt-1 max-w-[190px]">
                                    {scopeFilter === "personal"
                                        ? "Guarda cualquier sección del lienzo usando el botón 'Guardar en biblioteca'."
                                        : "No se encontraron secciones con el criterio de búsqueda actual."}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}