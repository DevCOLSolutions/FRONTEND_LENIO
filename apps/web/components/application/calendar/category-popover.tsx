"use client"

import React, { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import {
  useCreateEventCategory,
  useDeleteEventCategory,
  useUpdateEventCategory,
} from "@/hooks/agenda/use-event-categories"
import { useAgendaStore } from "@/store/agenda-store"
import type { EventCategory } from "@/types/agenda"

interface CategoryPopoverProps {
  /** El botón que abre el formulario (el "+" o el lápiz). */
  children: React.ReactNode
  /** Si viene, se edita; si no, se crea una nueva. */
  category?: EventCategory
  align?: "start" | "center" | "end"
}

/** Crear o editar una categoría en un desplegable junto al botón, sin abrir un modal. */
export function CategoryPopover({ children, category, align = "end" }: CategoryPopoverProps) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align={align} className="w-72 p-3">
        {open && <CategoryForm category={category} onClose={() => setOpen(false)} />}
      </PopoverContent>
    </Popover>
  )
}

function CategoryForm({ category, onClose }: { category?: EventCategory; onClose: () => void }) {
  const isEditing = !!category
  const createMutation = useCreateEventCategory()
  const updateMutation = useUpdateEventCategory()
  const deleteMutation = useDeleteEventCategory()
  const hiddenIds = useAgendaStore((s) => s.hiddenCategoryIds)
  const toggleCategory = useAgendaStore((s) => s.toggleCategory)

  const [name, setName] = useState(category?.name ?? "")
  const [colorHex, setColorHex] = useState(category?.colorHex ?? lenioPalette[0]!.hex)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const isPending = createMutation.isPending || updateMutation.isPending
  const canDelete = isEditing && !category.isReadOnlySource

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { name: name.trim(), colorHex }
    if (!payload.name) return
    try {
      if (category) await updateMutation.mutateAsync({ id: category.id, payload })
      else await createMutation.mutateAsync(payload)
      onClose()
    } catch {
      // El aviso lo muestra la mutación.
    }
  }

  const remove = async () => {
    if (!category) return
    try {
      await deleteMutation.mutateAsync(category.id)
      if (hiddenIds.has(category.id)) toggleCategory(category.id)
      onClose()
    } catch {
      setConfirmingDelete(false)
    }
  }

  if (confirmingDelete) {
    return (
      <div className="space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">¿Eliminar “{category?.name}”?</p>
          <p className="text-xs text-muted-foreground">Sus eventos no se borran: quedan sin categoría.</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setConfirmingDelete(false)} disabled={deleteMutation.isPending}>
            No
          </Button>
          <Button type="button" variant="destructive" size="sm" onClick={remove} disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? "Eliminando…" : "Eliminar"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={save} className="space-y-3">
      <p className="text-sm font-medium text-foreground">{isEditing ? "Editar categoría" : "Nueva categoría"}</p>

      <div className="space-y-1.5">
        <Label htmlFor="category-name">Nombre</Label>
        <Input
          id="category-name"
          autoFocus
          required
          maxLength={60}
          placeholder="Ej. Reuniones de área"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label>Color</Label>
        <div className="flex flex-wrap gap-1.5">
          {lenioPalette.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={colorHex === c.hex}
              onClick={() => setColorHex(c.hex)}
              style={{ backgroundColor: c.hex, color: c.text }}
              className={cn(
                "flex size-7 cursor-pointer items-center justify-center rounded-full border border-border",
                colorHex === c.hex && "ring-2 ring-ring ring-offset-2 ring-offset-popover"
              )}
            >
              {colorHex === c.hex && <Check className="size-3.5" />}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {canDelete ? (
          <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setConfirmingDelete(true)}>
            Eliminar
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="sm" disabled={isPending || !name.trim()}>
          {isPending ? "Guardando…" : isEditing ? "Guardar" : "Crear"}
        </Button>
      </div>
    </form>
  )
}
