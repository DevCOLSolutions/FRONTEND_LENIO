"use client"

import React from "react"
import { useDraggable } from "@dnd-kit/core"
import { TemplateNodeType } from "@/types/builderTemplate/template-node-type"
import { LucideIcon } from "lucide-react"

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
      className={`flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-xs select-none transition-all cursor-grab active:cursor-grabbing hover:border-primary/50 hover:bg-primary/5 hover:shadow-2xs active:scale-95 ${
        isDragging ? "opacity-30 border-dashed border-primary" : "bg-card text-card-foreground border-border"
      }`}
    >
      <Icon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
      <span className="text-center font-medium leading-tight text-[11px]">{displayName}</span>
    </button>
  )
}
