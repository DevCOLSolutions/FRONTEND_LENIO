"use client"

import { useState } from "react"
import { Archive } from "lucide-react"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useArchiveTemplate, useDeleteTemplate } from "@/hooks/builderTemplate/use-delete-template"
import { ApiError } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"

interface DeleteDocumentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  templateId: string
  /** Nombre del documento que se va a eliminar. */
  name: string
  /** Después de eliminarlo o archivarlo. */
  onDone?: () => void
}

/**
 * Eliminar un documento. Si tiene planeaciones no se puede: se dice por qué y qué hacer, y se ofrece archivarlo.
 * Nunca se archiva sin preguntar.
 */
export default function DeleteDocumentDialog({ open, onOpenChange, templateId, name, onDone }: DeleteDocumentDialogProps) {
  const remove = useDeleteTemplate()
  const archive = useArchiveTemplate()
  const [inUse, setInUse] = useState(false)

  const change = (next: boolean) => {
    onOpenChange(next)
    if (!next) setInUse(false)
  }

  const finish = () => {
    change(false)
    onDone?.()
  }

  const confirm = async () => {
    try {
      if (inUse) {
        await archive.mutateAsync(templateId)
        notify.success("Archivamos tu documento", "Las planeaciones siguen como estaban.", { icon: <Archive className="size-5 text-primary" /> })
      } else {
        await remove.mutateAsync(templateId)
        notify.success("Eliminamos tu documento", name)
      }
      finish()
    } catch (err) {
      if (!inUse && err instanceof ApiError && err.status === 409) {
        setInUse(true)
        return
      }
      notify.error(inUse ? "No pudimos archivarlo" : "No pudimos eliminarlo", getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={change}
      variant={inUse ? "default" : "destructive"}
      tag={inUse ? "Documento en uso" : "Eliminar documento"}
      title={inUse ? `${name} tiene planeaciones` : `¿Eliminar ${name}?`}
      description={
        inUse
          ? "No se puede eliminar mientras haya clases planeando con él. Primero elimina esas planeaciones en la pestaña Planeación de cada clase; las de periodos cerrados no se pueden quitar. Si solo quieres dejar de verlo, archívalo: las planeaciones siguen igual."
          : "Se borrará con todas sus versiones y no se podrá recuperar."
      }
      confirmLabel={inUse ? "Archivar" : "Eliminar"}
      isPending={remove.isPending || archive.isPending}
      onConfirm={confirm}
    />
  )
}
