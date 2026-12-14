"use client"

import React, { useState, useEffect, useMemo } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { FormTemplate, TemplateCategory } from "./types"
import { CreateFormatModal, PageSetupConfig } from "./create-format-modal"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"
import { ComponentLibraryStorageService } from "@/lib/builderTemplate/component-library-storage-service"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  LayoutGrid,
  User,
  Component,
  Search,
  Plus,
  FileText,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
  ArrowUpDown,
  ChevronDown,
  Megaphone,
  BarChart3,
  Boxes,
  Clock,
  Layers,
  FolderOpen,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

type MainTab = "library" | "my_formats" | "blocks"
type SortOrder = "recent" | "name_asc"
type TimeFilter = "all" | "week" | "month" | "older"

export function FormsDashboard() {
  const router = useRouter()
  const params = useParams()
  const currentNanoId = (params?.nanoId as string) || "workspace-docente"

  // Por defecto la pestaña activa es "Mis formatos"
  const [activeTab, setActiveTab] = useState<MainTab>("my_formats")
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>("all")
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOrder, setSortOrder] = useState<SortOrder>("recent")

  const [formats, setFormats] = useState<FormTemplate[]>([])
  const [blocks, setBlocks] = useState<ComponentLibraryItem[]>([])

  // Modal para Crear Nuevo Formato
  // Con ?crear=1 (por ejemplo desde Planeación) el modal de opciones se abre de una vez.
  const searchParams = useSearchParams()
  const [isModalOpen, setIsModalOpen] = useState(() => searchParams.get("crear") === "1")
  const [modalCategory, setModalCategory] = useState<TemplateCategory | "blank">("blank")
  const [isAiGenerated, setIsAiGenerated] = useState(false)

  // Cargar datos
  const reloadData = () => {
    const list = TemplateStorageService.getFormTemplates()
    setFormats(list)

    const libraryBlocks = ComponentLibraryStorageService.getItems()
    setBlocks(libraryBlocks)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial de formatos y bloques desde almacenamiento local
    reloadData()
  }, [])

  // Acciones sobre formatos
  const handleEdit = (fmt: FormTemplate) => {
    router.push(`/w/${currentNanoId}/forms/${fmt.nanoId}`)
  }

  const handleDuplicate = (fmt: FormTemplate) => {
    const dup = TemplateStorageService.duplicateTemplate(fmt.nanoId)
    if (dup) {
      reloadData()
    }
  }

  const handleDelete = (fmt: FormTemplate) => {
    TemplateStorageService.deleteTemplate(fmt.nanoId)
    reloadData()
  }

  // Acciones sobre bloques
  const handleUseBlock = (block: ComponentLibraryItem) => {
    // eslint-disable-next-line react-hooks/purity -- nanoId único generado en la acción del usuario
    const newNanoId = `formato-${Date.now()}`
    const { template } = TemplateStorageService.createTemplateWithInitialVersion(
      {
        nanoId: newNanoId,
        nombre: `Formato: ${block.nombre}`,
        categoria: block.category === "institutional" ? "institucional" : "plan_clase",
        generationStrategy: "unico",
        creadoPor: "Docente",
        descripcion: block.descripcion || `Basado en el bloque ${block.nombre}`,
      },
      {
        pageSize: "carta",
        orientation: "portrait",
        margins: { top: 15, right: 15, bottom: 15, left: 15 },
      }
    )

    TemplateStorageService.saveDraft(
      template.id,
      {
        id: "root",
        type: "section",
        placement: { row: 1, column: 1, colSpan: 12, rowSpan: 40 },
        style: {},
        props: { name: "Contenido Principal" },
        children: [block.rootNode],
      },
      {
        page: { tamano: "carta", orientacion: "portrait", margenes: { top: 15, right: 15, bottom: 15, left: 15 } },
        grid: { columns: 12, rowHeightMm: 5 },
      },
      []
    )

    reloadData()
    router.push(`/w/${currentNanoId}/forms/${template.nanoId}`)
  }

  const handleDeleteBlock = (blockId: string) => {
    ComponentLibraryStorageService.deleteItem(blockId)
    reloadData()
  }

  const handleOpenBlankFormatModal = () => {
    setModalCategory("blank")
    setIsAiGenerated(false)
    setIsModalOpen(true)
  }

  const handleCreateFormatSubmit = (config: PageSetupConfig) => {
    const newNanoId = isAiGenerated
      ? `formato-ia-${Date.now()}`
      : `formato-${config.category}-${Date.now()}`

    const { template } = TemplateStorageService.createTemplateWithInitialVersion(
      {
        nanoId: newNanoId,
        nombre: config.title,
        categoria: config.category,
        generationStrategy: config.generationStrategy,
        frecuencia: config.frecuencia,
        creadoPor: isAiGenerated ? "Asistente IA" : "Docente",
        descripcion: `Formato configurado en tamaño ${config.pageSize.toUpperCase()} (${
          config.orientation === "portrait" ? "Vertical" : "Horizontal"
        }).`,
      },
      {
        pageSize: config.pageSize,
        orientation: config.orientation,
        margins: config.margins,
      }
    )

    reloadData()
    setIsModalOpen(false)
    router.push(`/w/${currentNanoId}/forms/${template.nanoId}`)
  }

  // En la biblioteca compartida aparecen 0 porque aún no se ha generado la biblioteca compartida
  const libraryFormatsCount = 0

  // Formatos recientes (los 3 más recientes)
  const recentFormats = useMemo(() => {
    return [...formats].slice(0, 3)
  }, [formats])

  // Filtrado y ordenación de "Mis formatos"
  const filteredFormats = useMemo(() => {
    let result = [...formats]

    // Filtro de tiempo
    if (timeFilter === "week") {
      result = result.filter(
        (f) =>
          f.updatedAt.toLowerCase().includes("hoy") ||
          f.updatedAt.toLowerCase().includes("ayer") ||
          f.updatedAt.toLowerCase().includes("jul") ||
          f.updatedAt.toLowerCase().includes("ago")
      )
    } else if (timeFilter === "month") {
      result = result.filter((f) => !f.updatedAt.includes("2026-06"))
    } else if (timeFilter === "older") {
      result = result.filter((f) => f.updatedAt.includes("2026-06") || f.updatedAt.includes("Jun"))
    }

    // Filtro de categoría
    if (activeCategoryFilter !== "all") {
      result = result.filter(
        (f) =>
          f.categoryLabel.toLowerCase().includes(activeCategoryFilter.toLowerCase()) ||
          f.category.toLowerCase().includes(activeCategoryFilter.toLowerCase())
      )
    }

    // Buscador
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (f) => f.title.toLowerCase().includes(q) || f.description.toLowerCase().includes(q)
      )
    }

    // Ordenación
    if (sortOrder === "name_asc") {
      result.sort((a, b) => a.title.localeCompare(b.title))
    }

    return result
  }, [formats, timeFilter, activeCategoryFilter, searchQuery, sortOrder])

  const filteredBlocks = useMemo(() => {
    let result = [...blocks]

    if (activeCategoryFilter !== "all") {
      if (activeCategoryFilter === "custom") {
        result = result.filter((b) => b.scope === "personal" || b.scope === "organization")
      } else {
        result = result.filter((b) => b.category === activeCategoryFilter)
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (b) =>
          b.nombre.toLowerCase().includes(q) ||
          (b.descripcion ? b.descripcion.toLowerCase().includes(q) : false)
      )
    }

    if (sortOrder === "name_asc") {
      result.sort((a, b) => a.nombre.localeCompare(b.nombre))
    }

    return result
  }, [blocks, activeCategoryFilter, searchQuery, sortOrder])

  // Icono según categoría (suave, con color acorde a Lenio UI)
  const getFormatIcon = (category: string, title = "") => {
    const norm = title.toLowerCase()
    if (category === "comunicacion" || norm.includes("circular") || norm.includes("comunicad")) {
      return <Megaphone className="size-4 text-sky-600 dark:text-sky-400" />
    }
    if (category === "rubrica" || norm.includes("evaluaci") || norm.includes("rúbrica")) {
      return <BarChart3 className="size-4 text-emerald-600 dark:text-emerald-400" />
    }
    if (norm.includes("acta") || norm.includes("instituci")) {
      return <Layers className="size-4 text-indigo-600 dark:text-indigo-400" />
    }
    return <FileText className="size-4 text-primary" />
  }

  const templateCategories = [
    { key: "all", label: "Todas" },
    { key: "Académica", label: "Académicas" },
    { key: "Evaluación", label: "Evaluación" },
    { key: "Institucionales", label: "Institucionales" },
    { key: "Comunicaciones", label: "Comunicaciones" },
  ]

  const blockCategories = [
    { key: "all", label: "Todos" },
    { key: "institutional", label: "Institucionales" },
    { key: "academic", label: "Académicos" },
    { key: "evaluation", label: "Evaluación" },
  ]

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Barra Superior: Pestañas Segmentadas + Buscador + Botón "Crear formato" */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
        {/* Pestañas de Catálogo con Estilo Segmentado Lenio UI */}
        <div className="inline-flex items-center p-1 bg-muted/40 border border-border/70 rounded-lg gap-1">
          {/* 1. Biblioteca de plantillas (exactamente ese nombre, con 0) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("library")
              setActiveCategoryFilter("all")
            }}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer select-none",
              activeTab === "library"
                ? "bg-background text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-background/40"
            )}
          >
            <LayoutGrid className="size-3.5" />
            <span>Biblioteca de plantillas</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.2 rounded-full font-semibold transition-colors",
                activeTab === "library"
                  ? "bg-muted text-foreground"
                  : "bg-muted/70 text-muted-foreground"
              )}
            >
              {libraryFormatsCount}
            </span>
          </button>

          {/* 2. Mis formatos (donde están los formatos del usuario) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("my_formats")
              setActiveCategoryFilter("all")
            }}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer select-none",
              activeTab === "my_formats"
                ? "bg-background text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-background/40"
            )}
          >
            <User className="size-3.5" />
            <span>Mis formatos</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.2 rounded-full font-semibold transition-colors",
                activeTab === "my_formats"
                  ? "bg-primary/10 text-primary"
                  : "bg-muted/70 text-muted-foreground"
              )}
            >
              {formats.length}
            </span>
          </button>

          {/* 3. Bloques */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("blocks")
              setActiveCategoryFilter("all")
            }}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer select-none",
              activeTab === "blocks"
                ? "bg-background text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-background/40"
            )}
          >
            <Component className="size-3.5" />
            <span>Bloques</span>
            <span
              className={cn(
                "text-[10px] px-1.5 py-0.2 rounded-full font-semibold transition-colors",
                activeTab === "blocks"
                  ? "bg-muted text-foreground"
                  : "bg-muted/70 text-muted-foreground"
              )}
            >
              {blocks.length}
            </span>
          </button>
        </div>

        {/* Buscador y Acción Principal: Crear formato */}
        <div className="flex items-center gap-2">
          <div className="relative w-56 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={activeTab === "blocks" ? "Buscar bloques..." : "Buscar formatos..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8.5 pr-3 rounded-lg border-border/80 bg-background"
            />
          </div>

          <Button
            size="sm"
            onClick={handleOpenBlankFormatModal}
            className="h-8.5 px-3.5 rounded-lg text-xs font-medium gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 shadow-2xs"
          >
            <Plus className="size-3.5" />
            <span>Crear formato</span>
          </Button>
        </div>
      </div>

      {/* CONTENIDO SEGÚN PESTAÑA */}

      {/* 1. BIBLIOTECA DE PLANTILLAS (0 porque no se ha generado la biblioteca compartida) */}
      {activeTab === "library" && (
        <div className="py-16 text-center rounded-xl border border-dashed border-border/80 p-8 bg-muted/10 flex flex-col items-center justify-center max-w-xl mx-auto">
          <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3">
            <FolderOpen className="size-6" />
          </div>
          <h3 className="text-sm font-semibold text-foreground">Biblioteca compartida vacía</h3>
          <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed text-center">
            Aún no se han publicado plantillas oficiales en la biblioteca compartida del colegio. Cuando un coordinador o docente comparta una plantilla aprobada, estará disponible aquí para toda la institución.
          </p>
          <div className="flex items-center gap-2 mt-5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("my_formats")}
              className="h-8 text-xs font-medium rounded-lg"
            >
              Ir a Mis formatos
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenBlankFormatModal}
              className="h-8 text-xs font-medium rounded-lg gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              <span>Crear formato</span>
            </Button>
          </div>
        </div>
      )}

      {/* 2. MIS FORMATOS: CARDS PEQUEÑAS, RECIENTES Y FILTRO POR TIEMPO */}
      {activeTab === "my_formats" && (
        <div className="flex flex-col space-y-6">
          {/* SECCIÓN RECIENTES */}
          {!searchQuery && timeFilter === "all" && activeCategoryFilter === "all" && recentFormats.length > 0 && (
            <div className="flex flex-col space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Clock className="size-3.5 text-primary" />
                <span>Recientes</span>
                <span className="text-[11px] font-normal text-muted-foreground ml-1">
                  Formatos editados recientemente
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recentFormats.map((fmt) => (
                  <div
                    key={`rec-${fmt.id}`}
                    onClick={() => handleEdit(fmt)}
                    className="p-3 rounded-xl border border-border/70 bg-card hover:border-primary/40 hover:shadow-2xs transition-all flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                        {getFormatIcon(fmt.category, fmt.title)}
                      </div>
                      <div className="min-w-0">
                        <span className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors truncate block">
                          {fmt.title}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                          <span>{fmt.categoryLabel || fmt.category}</span>
                          <span>•</span>
                          <span>{fmt.updatedAt}</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEdit(fmt)
                      }}
                      className="size-7 p-0 text-muted-foreground group-hover:text-primary hover:bg-primary/10 rounded-md shrink-0"
                      title="Editar formato"
                    >
                      <Pencil className="size-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FILTROS DE TIEMPO + CATEGORÍAS + ORDENACIÓN */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-border/50">
            <div className="flex items-center flex-wrap gap-2">
              {/* Filtro por Tiempo */}
              <div className="inline-flex items-center p-0.5 rounded-lg border border-border/70 bg-muted/30 text-[11px]">
                <button
                  type="button"
                  onClick={() => setTimeFilter("all")}
                  className={cn(
                    "px-2.5 py-0.8 rounded-md transition-all font-medium cursor-pointer",
                    timeFilter === "all"
                      ? "bg-background text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("week")}
                  className={cn(
                    "px-2.5 py-0.8 rounded-md transition-all font-medium cursor-pointer",
                    timeFilter === "week"
                      ? "bg-background text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Esta semana
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("month")}
                  className={cn(
                    "px-2.5 py-0.8 rounded-md transition-all font-medium cursor-pointer",
                    timeFilter === "month"
                      ? "bg-background text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Este mes
                </button>
                <button
                  type="button"
                  onClick={() => setTimeFilter("older")}
                  className={cn(
                    "px-2.5 py-0.8 rounded-md transition-all font-medium cursor-pointer",
                    timeFilter === "older"
                      ? "bg-background text-foreground font-semibold shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Anteriores
                </button>
              </div>

              {/* Filtro por Categorías */}
              <div className="flex items-center flex-wrap gap-1.5 ml-1">
                {templateCategories.map((cat) => {
                  const isSelected = activeCategoryFilter === cat.key
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategoryFilter(cat.key)}
                      className={cn(
                        "rounded-lg px-2.5 py-0.8 text-[11px] transition-colors cursor-pointer",
                        isSelected
                          ? "bg-primary text-primary-foreground font-medium shadow-2xs"
                          : "bg-background border border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted/40"
                      )}
                    >
                      {cat.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Ordenación */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7.5 px-2.5 rounded-lg text-xs text-muted-foreground hover:text-foreground gap-1.5 border-border/80 cursor-pointer"
                >
                  <ArrowUpDown className="size-3" />
                  <span>{sortOrder === "recent" ? "Más recientes" : "Nombre (A-Z)"}</span>
                  <ChevronDown className="size-3 opacity-60 ml-0.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => setSortOrder("recent")}
                >
                  Más recientes
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setSortOrder("name_asc")}
                >
                  Nombre (A-Z)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* GRID DE CARDS PEQUEÑAS (ORGANIZADO, LIMPIO, NO TANTO NEGRO) */}
          {filteredFormats.length === 0 ? (
            <div className="py-14 text-center rounded-xl border border-dashed border-border/70 p-6 bg-muted/10">
              <FileText className="size-7 text-muted-foreground mx-auto mb-2 opacity-50" />
              <h4 className="text-xs font-semibold text-foreground">No se encontraron formatos</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Prueba con otro filtro de tiempo o crea un nuevo formato.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredFormats.map((fmt) => (
                <div
                  key={fmt.id}
                  className="bg-card border border-border/70 rounded-xl p-3.5 flex flex-col justify-between hover:border-primary/40 hover:shadow-2xs transition-all group"
                >
                  <div>
                    {/* Header de la card pequeña */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="size-7 rounded-md bg-muted/60 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                          {getFormatIcon(fmt.category, fmt.title)}
                        </div>
                        <Badge variant="outline" className="text-[10px] font-normal border-border/70 bg-background text-muted-foreground">
                          {fmt.categoryLabel || fmt.category}
                        </Badge>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-6.5 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <MoreHorizontal className="size-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDuplicate(fmt)}
                          >
                            <Copy className="size-3.5 text-muted-foreground" />
                            <span>Duplicar</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDelete(fmt)}
                          >
                            <Trash2 className="size-3.5" />
                            <span>Eliminar</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Título y descripción */}
                    <h3
                      className="font-semibold text-xs text-foreground line-clamp-1 mt-2.5 hover:text-primary transition-colors cursor-pointer"
                      title={fmt.title}
                      onClick={() => handleEdit(fmt)}
                    >
                      {fmt.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-relaxed min-h-[2rem]">
                      {fmt.description}
                    </p>

                    {/* Metadatos suaves */}
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-2 pt-2 border-t border-border/40">
                      <span className="truncate max-w-[120px]">{fmt.author}</span>
                      <span>{fmt.updatedAt}</span>
                    </div>
                  </div>

                  {/* Botón "Editar formato" */}
                  <div className="mt-3 pt-2.5 border-t border-border/50">
                    <Button
                      type="button"
                      size="sm"
                      className="w-full h-7.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      onClick={() => handleEdit(fmt)}
                    >
                      <Pencil className="size-3" />
                      <span>Editar formato</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. BLOQUES: CARDS PEQUEÑAS MODULARES */}
      {activeTab === "blocks" && (
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center flex-wrap gap-1.5">
              {blockCategories.map((cat) => {
                const isSelected = activeCategoryFilter === cat.key
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategoryFilter(cat.key)}
                    className={cn(
                      "rounded-lg px-2.5 py-0.8 text-[11px] transition-colors cursor-pointer",
                      isSelected
                        ? "bg-primary text-primary-foreground font-medium shadow-2xs"
                        : "bg-background border border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted/40"
                    )}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>

          {filteredBlocks.length === 0 ? (
            <div className="py-14 text-center rounded-xl border border-dashed border-border/70 p-6 bg-muted/10">
              <Boxes className="size-7 text-muted-foreground mx-auto mb-2 opacity-50" />
              <h4 className="text-xs font-semibold text-foreground">No se encontraron bloques</h4>
              <p className="text-xs text-muted-foreground mt-1">
                Prueba con otro término de búsqueda o selecciona otra categoría.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {filteredBlocks.map((block) => (
                <div
                  key={block.id}
                  className="bg-card border border-border/70 rounded-xl p-3.5 flex flex-col justify-between hover:border-primary/40 hover:shadow-2xs transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="size-7 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Boxes className="size-3.5" />
                      </div>
                      <Badge variant="outline" className="text-[10px] font-normal border-border/70 bg-background text-muted-foreground">
                        {block.category === "institutional" ? "Institucional" : "Académico"}
                      </Badge>
                    </div>

                    <h3
                      className="font-semibold text-xs text-foreground line-clamp-1 mt-2.5 hover:text-primary transition-colors cursor-pointer"
                      onClick={() => handleUseBlock(block)}
                    >
                      {block.nombre}
                    </h3>
                    <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-relaxed min-h-[2rem]">
                      {block.descripcion || "Bloque modular predefinido para inserción en formatos."}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-border/50">
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1 h-7.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      onClick={() => handleUseBlock(block)}
                    >
                      <Pencil className="size-3" />
                      <span>Crear formato con bloque</span>
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7.5 rounded-lg border border-border/70 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <MoreHorizontal className="size-3.5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDeleteBlock(block.id)}
                        >
                          <Trash2 className="size-3.5" />
                          <span>Eliminar</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal para Crear Formato */}
      <CreateFormatModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          if (searchParams.get("crear") === "1") router.replace(`/w/${currentNanoId}/forms`)
        }}
        initialCategory={modalCategory}
        isAiGenerated={isAiGenerated}
        onSubmit={handleCreateFormatSubmit}
      />
    </div>
  )
}

export default FormsDashboard
