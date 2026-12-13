"use client"

import React from "react"
import { useDraggable } from "@dnd-kit/core"
import { ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import { LayoutGrid, Plus, Trash2, GripVertical } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

interface SidebarLibraryItemProps {
  item: ComponentLibraryItem
  onInsert: (item: ComponentLibraryItem) => void
  onDelete?: (id: string) => void
}

export default function SidebarLibraryItem({
  item,
  onInsert,
  onDelete,
}: SidebarLibraryItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${item.id}`,
    data: {
      isLibraryItem: true,
      libraryItem: item,
    },
  })

  // Obtener resumen de los tipos de bloques contenidos en la sección
  const childTypes = React.useMemo(() => {
    if (item.rootNode.type !== "section" || !item.rootNode.children) return []
    const seen = new Set<string>()
    return item.rootNode.children
      .map((c) => c.type)
      .filter((t) => {
        if (seen.has(t)) return false
        seen.add(t)
        return true
      })
      .slice(0, 4)
  }, [item.rootNode])

  const isSystem = item.scope === "system"

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group relative flex flex-col gap-2 rounded-xl border p-3 text-xs bg-card text-card-foreground border-border/80 transition-all hover:border-primary/50 hover:shadow-2xs",
        isDragging && "opacity-30 border-dashed border-primary"
      )}
    >
      {/* Encabezado de la tarjeta */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted text-muted-foreground transition-colors"
            title="Arrastra hacia el lienzo"
          >
            <GripVertical className="size-3.5" />
          </div>
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0">
            <LayoutGrid className="size-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-xs leading-tight text-slate-900 truncate">
              {item.nombre}
            </h4>
            <span
              className={cn(
                "inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.2 rounded",
                isSystem
                  ? "bg-slate-100 text-slate-600 border border-slate-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              )}
            >
              {isSystem ? "Predeterminado" : "Mi Sección"}
            </span>
          </div>
        </div>

        {!isSystem && onDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(item.id)
            }}
            className="size-6 text-muted-foreground hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Eliminar de mi biblioteca"
          >
            <Trash2 className="size-3" />
          </Button>
        )}
      </div>

      {/* Descripción opcional */}
      {item.descripcion && (
        <p className="text-[11px] text-muted-foreground line-clamp-2 pl-6">
          {item.descripcion}
        </p>
      )}

      {/* Etiquetas de componentes internos */}
      {childTypes.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-6">
          {childTypes.map((tipo) => {
            const def = TEMPLATE_NODE_DEFINITIONS[tipo as keyof typeof TEMPLATE_NODE_DEFINITIONS]
            return (
              <span
                key={tipo}
                className="text-[9px] bg-muted/70 text-muted-foreground px-1.5 py-0.5 rounded border border-border/50 font-medium"
              >
                {def?.displayName || tipo}
              </span>
            )
          })}
        </div>
      )}

      {/* Barra de acción rápida */}
      <div className="flex items-center justify-between pt-1 border-t border-border/50 pl-6 mt-0.5">
        <span className="text-[10px] text-muted-foreground">
          {item.rootNode.type === "section" ? `${item.rootNode.children?.length || 0} bloques` : "1 bloque"}
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onInsert(item)}
          className="h-6 px-2 text-[11px] gap-1 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
        >
          <Plus className="size-3" />
          Insertar
        </Button>
      </div>
    </div>
  )
}
