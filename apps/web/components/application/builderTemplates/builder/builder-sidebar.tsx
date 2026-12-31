"use client"

import { useState, useMemo } from "react"
import { LayoutGrid, Library, Search } from "lucide-react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { useDeleteLibrarySection, useLibrarySections } from "@/hooks/builderTemplate/use-library-sections"
import { useCanManageDocument } from "@/hooks/builderTemplate/use-document-permissions"
import { ApiError } from "@/lib/api"
import SidebarDraggableItem from "./sidebar-draggable-item"
import SidebarLibraryItem from "./sidebar-library-item"
import InspectorSection from "../inspector/inspector-section"
import ReportCardDataList from "./report-card-data-list"
import GalleryPanel from "../gallery/gallery-panel"
import { templateKindOf, type BlockGroupId } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { Input } from "@workspace/ui/components/input"
import { sileo } from "sileo"

const GRUPOS: { id: BlockGroupId; titulo: string; tipos: TemplateNodeType[] }[] = [
    { id: "boletin", titulo: "Boletín", tipos: ["notasPeriodo"] },
    { id: "estructura", titulo: "Estructura", tipos: ["spacer", "divider", "pageBreak"] },
    { id: "texto", titulo: "Texto", tipos: ["text", "callout", "codigoNumeracion"] },
    { id: "preguntas", titulo: "Preguntas", tipos: ["choice", "trueFalse", "cloze", "lines"] },
    { id: "captura", titulo: "Captura", tipos: ["input", "textarea", "checkbox", "date", "signature"] },
    { id: "datos", titulo: "Datos", tipos: ["table"] },
    { id: "multimedia", titulo: "Multimedia", tipos: ["image", "qr"] },
]

/** Grupos que se abren solos: Texto siempre, y Preguntas cuando el tipo de documento las ofrece. */
const GRUPOS_ABIERTOS: BlockGroupId[] = ["boletin", "texto", "preguntas"]

interface BuilderSidebarProps {
    /** Tipo de documento: decide qué grupos de bloques se ofrecen. */
    tipo?: TemplateKind
}

export default function BuilderSidebar({ tipo }: BuilderSidebarProps) {
    const kind = templateKindOf(tipo)
    const grupos = GRUPOS.filter((grupo) => kind.blockGroups.includes(grupo.id))
    const [tab, setTab] = useState<"bloques" | "biblioteca">("bloques")
    const [libraryTab, setLibraryTab] = useState<"plantillas" | "imagenes">("imagenes")
    const [searchQuery, setSearchQuery] = useState("")
    const { items: libraryItems, isLoading: loadingLibrary } = useLibrarySections(tab === "biblioteca")
    const deleteSection = useDeleteLibrarySection()
    const canManage = useCanManageDocument()

    const root = useTemplateBuilderStore((s) => s.root)
    const insertarBloque = useTemplateBuilderStore((s) => s.insertarBloque)
    const insertarSubarbol = useTemplateBuilderStore((s) => s.insertarSubarbol)

    const handleAgregar = (tipo: TemplateNodeType) => {
        if (!root) return
        insertarBloque(tipo)
    }

    const handleInsertarBiblioteca = (item: ComponentLibraryItem) => {
        if (!root) return
        insertarSubarbol(item.rootNode)
        sileo.success({
            title: "Sección insertada",
            description: `Se agregó "${item.nombre}" al lienzo.`,
        })
    }

    const handleEliminarBiblioteca = (id: string) => {
        deleteSection.mutate(id, {
            onSuccess: () =>
                sileo.success({
                    title: "Sección eliminada",
                    description: "La sección fue removida de tu biblioteca.",
                }),
            onError: (error) =>
                sileo.error({
                    title: "No se pudo eliminar la sección",
                    description: error instanceof ApiError && error.status === 403 ? "Solo su autor o quien administra el espacio puede eliminarla." : "Intenta nuevamente.",
                }),
        })
    }

    // Filtrado en vivo de las plantillas por la búsqueda
    const filteredLibraryItems = useMemo(() => {
        return libraryItems.filter((item) => {
            if (!searchQuery.trim()) return true
            const query = searchQuery.toLowerCase()
            return (
                item.nombre.toLowerCase().includes(query) ||
                (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                item.category.toLowerCase().includes(query)
            )
        })
    }, [libraryItems, searchQuery])
    const lenioItems = filteredLibraryItems.filter((item) => item.scope === "system")
    const propiasItems = filteredLibraryItems.filter((item) => item.scope !== "system")

    return (
        <div className="w-80 border-r flex flex-col shrink-0 bg-background">
            <div className="flex border-b">
                <button
                    onClick={() => setTab("bloques")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        tab === "bloques"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <LayoutGrid className="size-4" />
                    Bloques
                </button>
                <button
                    onClick={() => setTab("biblioteca")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        tab === "biblioteca"
                            ? "border-primary text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                    <Library className="size-4" />
                    Biblioteca
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
                {tab === "bloques" ? (
                    <div className="flex flex-col">
                        {grupos.map((grupo) => (
                            <InspectorSection key={`${kind.value}-${grupo.id}`} title={grupo.titulo} defaultOpen={GRUPOS_ABIERTOS.includes(grupo.id)}>
                                <div className="flex flex-col gap-1.5">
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
                            </InspectorSection>
                        ))}
                        {kind.value === "boletin" && <ReportCardDataList />}
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                        {/* Plantillas / Imágenes */}
                        <div className="flex gap-1 rounded-lg bg-muted/60 p-0.5 text-sm">
                            {(
                                [
                                    ["imagenes", "Imágenes"],
                                    ["plantillas", "Plantillas"],
                                ] as const
                            ).map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setLibraryTab(key)}
                                    className={`flex-1 rounded-md px-2 py-1.5 font-medium transition-all ${
                                        libraryTab === key
                                            ? "bg-background text-foreground shadow-2xs"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {libraryTab === "plantillas" ? (
                            <>
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                                    <Input
                                        placeholder="Buscar plantilla..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-8 bg-muted/40"
                                    />
                                </div>

                                {(
                                    [
                                        ["De Lenio", lenioItems, "Por ahora no hay plantillas de Lenio."],
                                        ["Propias", propiasItems, "Guarda cualquier sección del lienzo para tenerla aquí."],
                                    ] as const
                                ).map(([titulo, items, vacio]) => (
                                    <InspectorSection key={titulo} title={titulo} defaultOpen>
                                        {items.length > 0 ? (
                                            <div className="flex flex-col gap-2.5">
                                                {items.map((item) => (
                                                    <SidebarLibraryItem
                                                        key={item.id}
                                                        item={item}
                                                        onInsert={handleInsertarBiblioteca}
                                                        onDelete={canManage(item.creadoPorId) ? handleEliminarBiblioteca : undefined}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-center text-xs text-muted-foreground">{loadingLibrary ? "Cargando secciones…" : vacio}</p>
                                        )}
                                    </InspectorSection>
                                ))}
                            </>
                        ) : (
                            <GalleryPanel />
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}