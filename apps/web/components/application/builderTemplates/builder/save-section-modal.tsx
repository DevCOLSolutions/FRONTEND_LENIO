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
import { ComponentLibraryCategory, ComponentLibraryScope, ComponentLibraryItem } from "@/types/builderTemplate/component-library"
import { ComponentLibraryStorageService } from "@/lib/builderTemplate/component-library-storage-service"
import { clonarConNuevosIds } from "@/lib/builderTemplate/template-node-factory"
import { BookmarkPlus, Sparkles } from "lucide-react"
import { sileo } from "sileo"
import { useParams } from "next/navigation"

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
  const { nanoId: workspaceNanoId } = useParams<{ nanoId: string }>()
  const [nombre, setNombre] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [category, setCategory] = useState<ComponentLibraryCategory>("academic")
  const [scope, setScope] = useState<ComponentLibraryScope>("personal")
  const [isSubmitting, setIsSubmitting] = useState(false)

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

    setIsSubmitting(true)
    try {
      const now = new Date().toISOString()
      const slug = nombre
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")

      const libraryItem: ComponentLibraryItem = {
        id: `lib_${Date.now()}`,
        nanoId: `sec-${slug || "custom"}-${Date.now().toString().slice(-4)}`,
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || undefined,
        scope,
        category,
        organizationId: workspaceNanoId || "org_1",
        rootNode: clonarConNuevosIds(sectionNode),
        creadoPor: "docente",
        creadoEn: now,
        modificadoEn: now,
      }

      ComponentLibraryStorageService.saveItem(libraryItem)

      sileo.success({
        title: "Sección guardada en biblioteca",
        description: `"${libraryItem.nombre}" ahora está disponible en tus componentes guardados.`,
      })

      if (onSaved) onSaved()
      onClose()
    } catch (err) {
      console.error("Error guardando sección en biblioteca:", err)
      sileo.error({
        title: "Error al guardar",
        description: "No se pudo guardar la sección en la biblioteca.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const childCount = sectionNode?.children?.length ?? 0

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-primary mb-1">
              <div className="p-2 rounded-full bg-primary/10">
                <BookmarkPlus className="size-4" />
              </div>
              <DialogTitle className="text-base font-semibold">
                Guardar Sección en Biblioteca
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Guarda esta sección con sus {childCount} {childCount === 1 ? "bloque" : "bloques"} organizados
              para reutilizarla en otros formatos pedagógicos.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            {/* Nombre */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-name" className="text-xs font-semibold">
                Nombre de la sección *
              </Label>
              <Input
                id="sec-name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. Encabezado Institucional, Datos de Laboratorio..."
                className=""
                required
              />
            </div>

            {/* Categoría */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-category" className="text-xs font-semibold">
                Categoría
              </Label>
              <Select
                value={category}
                onValueChange={(val) => setCategory(val as ComponentLibraryCategory)}
              >
                <SelectTrigger id="sec-category" className="">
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
              <Label htmlFor="sec-scope" className="text-xs font-semibold">
                Ámbito de disponibilidad
              </Label>
              <Select
                value={scope}
                onValueChange={(val) => setScope(val as ComponentLibraryScope)}
              >
                <SelectTrigger id="sec-scope" className="">
                  <SelectValue placeholder="Selecciona el alcance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal (Solo visible para mí)</SelectItem>
                  <SelectItem value="organization">
                    Organización (Disponible para toda la institución)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Descripción */}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sec-desc" className="text-xs font-semibold">
                Descripción (opcional)
              </Label>
              <Textarea
                id="sec-desc"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Indica el propósito de esta sección o instrucciones de uso..."
                rows={2}
                className="text-xs resize-none"
              />
            </div>
          </div>

          <DialogFooter className="flex items-center justify-end gap-2 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!nombre.trim() || isSubmitting}
              className="text-xs gap-1.5"
            >
              <Sparkles className="size-3.5" />
              Guardar en Biblioteca
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
