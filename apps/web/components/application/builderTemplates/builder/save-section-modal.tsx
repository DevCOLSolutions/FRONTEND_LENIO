"use client"

import React, { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { SectionNode } from "@/types/builderTemplate/template-node"
import { ComponentLibraryCategory, ComponentLibraryScope } from "@/types/builderTemplate/component-library"
import { useCreateLibrarySection } from "@/hooks/builderTemplate/use-library-sections"
import { clonarConNuevosIds } from "@/lib/builderTemplate/template-node-factory"
import { sileo } from "sileo"

interface SaveSectionModalProps {
  isOpen: boolean
  onClose: () => void
  sectionNode: SectionNode | null
  onSaved?: () => void
}

export default function SaveSectionModal({
  isOpen,
  onClose,
  sectionNode,
  onSaved,
}: SaveSectionModalProps) {
  const createSection = useCreateLibrarySection()
  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [category, setCategory] = useState<ComponentLibraryCategory>("academic")
  const [scope, setScope] = useState<ComponentLibraryScope>("personal")

  useEffect(() => {
    if (isOpen && sectionNode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reinicio del formulario al abrir el modal
      setNombre(sectionNode.props?.name || "Mi Sección Personalizada")
      setDescripcion("")
      setCategory("academic")
      setScope("personal")
    }
  }, [isOpen, sectionNode])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!sectionNode || !nombre.trim()) return

    createSection.mutate(
      {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
        scope,
        category,
        rootNode: clonarConNuevosIds(sectionNode),
      },
      {
        onSuccess: (item) => {
          sileo.success({
            title: "Sección guardada en biblioteca",
            description: `"${item.nombre}" ahora está disponible en tus componentes guardados.`,
          })
          if (onSaved) onSaved()
          onClose()
        },
        onError: () =>
          sileo.error({
            title: "Error al guardar",
            description: "No se pudo guardar la sección en la biblioteca.",
          }),
      }
    )
  }

  const isSubmitting = createSection.isPending
  const childCount = sectionNode?.children?.length ?? 0

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-foreground">Guardar en Biblioteca</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Guarda esto con sus {childCount} {childCount === 1 ? "bloque" : "bloques"} organizados
              para reutilizarlo en otros documentos.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            {/* Nombre */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-name">
                Nombre
              </Label>
              <Input
                id="sec-name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Encabezado institucional"
                required
              />
            </div>

            {/* Categoría */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-category">
                Categoría
              </Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory(val as ComponentLibraryCategory)}
              >
                <SelectTrigger id="sec-category" className="w-full">
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="academic">Académico / Pedagógico</SelectItem>
                  <SelectItem value="institutional">Institucional</SelectItem>
                  <SelectItem value="administrative">Administrativo</SelectItem>
                  <SelectItem value="quality">Calidad / Seguimiento</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Ámbito de Disponibilidad */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-scope">
                Ámbito de disponibilidad
              </Label>
              <Select
                value={scope}
                onValueChange={(val) => setScope(val as ComponentLibraryScope)}
              >
                <SelectTrigger id="sec-scope" className="w-full">
                  <SelectValue placeholder="Selecciona el alcance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal (solo para mí)</SelectItem>
                  <SelectItem value="organization">Organización (toda la institución)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Descripción */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-desc">
                Descripción (opcional)
              </Label>
              <Textarea
                id="sec-desc"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Para qué sirve o cómo usarlo"
                rows={2}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" disabled={!nombre.trim() || isSubmitting}>
              Guardar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
