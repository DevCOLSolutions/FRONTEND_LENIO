"use client"

import React from "react"
import { FormTemplate, FilterCategory } from "./types"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  Search,
  MoreVertical,
  Pencil,
  Copy,
  Trash2,
  Eye,
  Building2,
  Clock,
  Filter,
  CalendarSync,
  FileCheck,
  Megaphone,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface RecentFormatsListProps {
  formats: FormTemplate[]
  searchQuery: string
  onSearchChange: (q: string) => void
  activeFilter: FilterCategory
  onFilterChange: (filter: FilterCategory) => void
  onEdit: (format: FormTemplate) => void
  onDuplicate: (format: FormTemplate) => void
  onPreview: (format: FormTemplate) => void
  onDelete: (id: string) => void
}

export const RecentFormatsList: React.FC<RecentFormatsListProps> = ({
  formats,
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  onEdit,
  onDuplicate,
  onPreview,
  onDelete,
}) => {
  const filteredFormats = formats.filter((fmt) => {
    const matchesSearch =
      fmt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fmt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fmt.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchesSearch) return false

    if (activeFilter === "my_formats") return !fmt.isInstitutional
    if (activeFilter === "institutional") return fmt.isInstitutional
    if (activeFilter === "drafts") return fmt.status === "borrador"
    if (activeFilter === "published") return fmt.status === "publicado"
    if (activeFilter === "periodico") return fmt.generationStrategy === "periodico"
    if (activeFilter === "unico") return fmt.generationStrategy === "unico"
    if (activeFilter === "informativo") return fmt.generationStrategy === "informativo"

    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">Formatos trabajados anteriormente</h3>
          <p className="text-xs text-slate-500">
            Historial de guías, rúbricas, planes e informes clasificados por su propósito institucional.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o tipo..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 bg-white border-slate-200"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => onFilterChange("all")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Todos ({formats.length})
        </button>
        <button
          onClick={() => onFilterChange("periodico")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "periodico" ? "bg-amber-600 text-white font-semibold" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Periódicos
        </button>
        <button
          onClick={() => onFilterChange("unico")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "unico" ? "bg-blue-600 text-white font-semibold" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Diligenciamiento Único
        </button>
        <button
          onClick={() => onFilterChange("informativo")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "informativo" ? "bg-purple-600 text-white font-semibold" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Informativos
        </button>
        <button
          onClick={() => onFilterChange("my_formats")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "my_formats" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Mis formatos
        </button>
        <button
          onClick={() => onFilterChange("institutional")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "institutional" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Institucionales
        </button>
        <button
          onClick={() => onFilterChange("published")}
          className={cn(
            "px-3 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
            activeFilter === "published" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          )}
        >
          Publicados
        </button>
      </div>

      {/* Grid of Formats */}
      {filteredFormats.length === 0 ? (
        <div className="py-12 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-white space-y-2">
          <Filter className="h-8 w-8 mx-auto text-slate-300 stroke-1" />
          <p className="text-sm font-semibold text-slate-800">No se encontraron formatos</p>
          <p className="text-xs text-slate-400">Intenta cambiar la búsqueda o el filtro seleccionado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFormats.map((fmt) => (
            <div
              key={fmt.id}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-3 group"
            >
              {/* Top Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] font-semibold px-2 py-0.5 bg-slate-100 text-slate-700">
                      {fmt.categoryLabel}
                    </Badge>
                    {fmt.generationStrategy === "periodico" && (
                      <Badge variant="outline" className="text-[10px] font-semibold px-1.5 py-0 bg-amber-50 text-amber-700 border-amber-200 gap-1">
                        <CalendarSync className="h-2.5 w-2.5" /> Periódico {fmt.frecuencia ? `(${fmt.frecuencia})` : ""}
                      </Badge>
                    )}
                    {fmt.generationStrategy === "unico" && (
                      <Badge variant="outline" className="text-[10px] font-semibold px-1.5 py-0 bg-blue-50 text-blue-700 border-blue-200 gap-1">
                        <FileCheck className="h-2.5 w-2.5" /> Único
                      </Badge>
                    )}
                    {fmt.generationStrategy === "informativo" && (
                      <Badge variant="outline" className="text-[10px] font-semibold px-1.5 py-0 bg-purple-50 text-purple-700 border-purple-200 gap-1">
                        <Megaphone className="h-2.5 w-2.5" /> Informativo
                      </Badge>
                    )}
                    {fmt.isInstitutional ? (
                      <Badge variant="outline" className="text-[10px] font-semibold px-1.5 py-0 bg-sky-50 text-sky-700 border-sky-200 gap-1">
                        <Building2 className="h-2.5 w-2.5" /> Institucional
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-semibold px-1.5 py-0",
                          fmt.status === "publicado"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        )}
                      >
                        {fmt.status === "publicado" ? "Publicado" : "Borrador"}
                      </Badge>
                    )}
                  </div>

                  {/* Actions Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-900">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(fmt)} className="cursor-pointer text-xs">
                        <Pencil className="h-3.5 w-3.5 mr-2" /> Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDuplicate(fmt)} className="cursor-pointer text-xs">
                        <Copy className="h-3.5 w-3.5 mr-2" /> Duplicar
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onPreview(fmt)} className="cursor-pointer text-xs">
                        <Eye className="h-3.5 w-3.5 mr-2" /> Previsualizar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(fmt.id)}
                        className="cursor-pointer text-xs text-red-600 focus:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <h4
                  onClick={() => onEdit(fmt)}
                  className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer leading-snug line-clamp-2"
                >
                  {fmt.title}
                </h4>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {fmt.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="truncate">{fmt.courseName || fmt.author}</span>
                <span className="flex items-center gap-1 shrink-0 font-medium text-slate-500">
                  <Clock className="h-3 w-3" /> {fmt.updatedAt}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
