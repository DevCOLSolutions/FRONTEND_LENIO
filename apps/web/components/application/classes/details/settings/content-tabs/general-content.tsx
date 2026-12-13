"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { formatDate } from "@/lib/dateFormat"
import { getMeshGradientStyle } from "@/lib/getMeshGradientStyle"
import { lenioPalette } from "@/lib/palette"
import { useModalStore } from "@/store/modal-store"
import { Button } from "@workspace/ui/components/button"
import { InlineEdit } from "@workspace/ui/components/InlineEdit"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Separator } from "@workspace/ui/components/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Pencil, Trash2, Archive, ShieldAlert, Loader2 } from "lucide-react"
import { ClassOwnershipBadge } from "../../class-ownership-badge"
import { useDeleteClass } from "@/hooks/classes/use-delete-class"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams, useRouter } from "next/navigation"
import { sileo } from "sileo"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useClaseStore } from "@/store/class-store"

interface GeneralSettingsTabProps {
  clase: Clase
}

export function GeneralSettingsTab({ clase }: GeneralSettingsTabProps) {
  const { open } = useModalStore()
  const [estado, setEstado] = useState<"activa" | "archivada">(clase.estado || "activa")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const params = useParams<{ nanoId: string; claseId: string }>()
  const router = useRouter()
  const deleteClass = useDeleteClass()
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const workspaceId = params?.nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || clase.workspaceId

  async function handleDeleteClass() {
    try {
      setIsDeleteDialogOpen(false)
      const targetWorkspace = params?.nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || clase.workspaceId
      const targetUrl = targetWorkspace ? `/w/${targetWorkspace}/classes` : "/classes"

      await deleteClass.mutateAsync(clase.id || clase.nanoId)
      useClaseStore.getState().setActive(null)

      sileo.success({
        title: "Clase eliminada correctamente",
        duration: 6000,
        fill: "black",
        styles: {
          title: "text-white!",
          description: "text-white/75!",
        },
      })

      router.replace(`/w/${workspaceId}/classes`)

      setTimeout(() => {
        if (typeof window !== "undefined" && window.location.pathname.includes("/settings")) {
          window.location.href = targetUrl
        }
      }, 150)
    } catch (err) {
      setIsDeleteDialogOpen(false)
      const message = getApiErrorMessage(err, "No se pudo eliminar la clase. Intenta de nuevo.")
      sileo.error({
        title: "Error al eliminar clase",
        description: message,
        duration: 5000,
      })
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(formData)
    console.log("Datos del formulario General:", data)
  }

  const color = lenioPalette.find((c) => c.id === clase.paletteId)

  return (
    <div className="space-y-6 pb-6">
      <form onSubmit={handleSubmit} className="w-full space-y-5">
        {/* Header Preview Banner */}
        <div
          className="flex items-center gap-3 rounded-xl border border-dashed p-4 shadow-2xs"
          style={getMeshGradientStyle(color?.hex)}
        >
          <div className="flex justify-between w-full items-end">
            <div className="flex gap-3 items-center">
              <div className="group relative bg-white/90 dark:bg-zinc-950/90 rounded-lg w-16 h-16 flex items-center justify-center text-xl shadow-xs">
                <WorkspaceIcon iconId={clase.iconId} size={42} />

                <Button
                  size="sm"
                  type="button"
                  variant="secondary"
                  onClick={() => open("change-icon")}
                  className="absolute -bottom-1.5 -right-1.5 rounded-full text-primary opacity-0 shadow-sm transition-opacity group-hover:opacity-100 h-6 w-6 p-0"
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>

              <div className="leading-tight">
                <h2 className="text-lg font-bold text-slate-900">
                  <InlineEdit value={clase.nombre} onSave={(value) => console.log(value)} />
                </h2>
                <div className="text-xs text-slate-600 flex items-center gap-2 mt-1">
                  <span>{clase?.area} &bull; {clase.grado}</span>
                  {estado === "activa" ? (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      Activa
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-800">
                      Archivada
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-xs font-semibold text-slate-700">Código: {clase.codigo}</p>
              <p className="text-xs text-slate-500">Creada el {formatDate(clase.creadoEn)}</p>
              <ClassOwnershipBadge organizationName="" />
            </div>
          </div>
        </div>

        {/* Identity Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Nombre de la clase *</Label>
            <Input name="name" defaultValue={clase.nombre} className="" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Asignatura / Área *</Label>
            <Input name="subject" defaultValue={clase.area} className="" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Grado / Nivel *</Label>
            <Input name="grade" defaultValue={clase.grado} className="" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Grupo / Sección</Label>
            <Input name="group" defaultValue="Grupo A" className="" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Año escolar</Label>
            <Input name="academicYear" defaultValue={String(clase.academicYear || clase.año || "")} className="" />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-slate-700">Docente responsable</Label>
            <Input name="responsibleTeacher" defaultValue="Prof. Carlos Mendoza" className="" />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold text-slate-700">Descripción de la clase</Label>
          <Textarea
            name="description"
            defaultValue="Curso completo enfocado en el desarrollo de competencias científicas y resolución de problemas."
            className="text-xs min-h-20 resize-none"
          />
        </div>

        <div className="flex flex-col gap-1.5 max-w-xs">
          <Label className="text-xs font-semibold text-slate-700">Estado de la clase</Label>
          <Select value={estado} onValueChange={(v) => setEstado(v as "activa" | "archivada")}>
            <SelectTrigger className="">
              <SelectValue placeholder="Seleccionar estado" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="activa">Activa (Visible para estudiantes)</SelectItem>
              <SelectItem value="archivada">Archivada (Solo lectura)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
          Guardar cambios de la clase
        </Button>
      </form>

      <Separator />

      {/* Dangerous Actions Zone */}
      <div className="p-4 rounded-xl border border-red-200 bg-red-50/40 space-y-3">
        <div className="flex items-center gap-2 text-red-800 font-semibold text-xs">
          <ShieldAlert className="h-4 w-4" /> Zona de peligro
        </div>
        <p className="text-xs text-slate-600">
          Archivar o eliminar una clase deshabilitará el acceso de los estudiantes y ocultará la planilla de notas.
        </p>

        <div className="flex items-center gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs border-slate-300 text-slate-700 gap-1.5"
          >
            <Archive className="h-3.5 w-3.5" /> Archivar clase
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="h-8 text-xs gap-1.5"
          >
            <Trash2 className="h-3.5 w-3.5" /> Eliminar clase permanentemente
          </Button>
        </div>
      </div>

      {/* Modal de confirmación para eliminar clase */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base text-destructive flex items-center gap-2">
              <Trash2 className="size-4" /> ¿Eliminar clase permanentemente?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-600 pt-2 space-y-2">
              <span>
                Estás a punto de eliminar la clase <strong>"{clase.nombre}"</strong> ({clase.area} - {clase.grado}).
              </span>
              <span className="block font-medium text-destructive bg-red-50 dark:bg-red-950/30 p-2.5 rounded-lg border border-red-200 dark:border-red-900/50 mt-2">
                ⚠️ Esta acción no se puede deshacer. Se eliminarán permanentemente todas las actividades, notas, asistencia y datos vinculados a esta clase.
              </span>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={deleteClass.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDeleteClass}
              disabled={deleteClass.isPending}
              className="gap-1.5"
            >
              {deleteClass.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 className="size-3.5" />
                  Sí, eliminar clase
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}