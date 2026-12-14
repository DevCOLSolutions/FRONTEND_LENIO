"use client"

import React from "react"
import { useDraggable } from "@dnd-kit/core"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { GripVertical, LucideIcon } from "lucide-react"

interface SidebarDraggableItemProps {
  tipo: TemplateNodeType
  displayName: string
  icon: LucideIcon
  onClick: () => void
}

export default function SidebarDraggableItem({
  tipo,
  displayName,
  icon: Icon,
  onClick,
}: SidebarDraggableItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${tipo}`,
    data: {
      isPaletteItem: true,
      tipo,
    },
  })

  return (
    <button
      ref={setNodeRef}
      onClick={onClick}
      {...attributes}
      {...listeners}
      className={`flex h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm select-none transition-all cursor-grab active:cursor-grabbing hover:border-primary/50 hover:bg-primary/5 hover:shadow-2xs ${
        isDragging ? "opacity-30 border-dashed border-primary" : "bg-card text-card-foreground border-border"
      }`}
    >
      <GripVertical className="-ml-1.5 size-4 shrink-0 text-muted-foreground/60" />
      <Icon className="size-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
      <span className="truncate text-left font-medium text-sm">{displayName}</span>
    </button>
  )
}
