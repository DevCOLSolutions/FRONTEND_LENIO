"use client"

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Archive, Loader2, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Clase } from "@/types/classes"
import { useArchiveClass, useDeleteClass } from "@/hooks/classes/use-delete-class"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useClaseStore } from "@/store/class-store"
import { getApiErrorMessage } from "@/lib/api/translator"

type Action = "archive" | "delete"

export function DeleteSection({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const [pending, setPending] = useState<Action | null>(null)
    const params = useParams<{ nanoId: string }>()
    const router = useRouter()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = params?.nanoId || activeWorkspace?.publicId || activeWorkspace?.nanoId || clase.workspaceId
    const archiveClass = useArchiveClass()
    const deleteClass = useDeleteClass()

    const mutation = pending === "archive" ? archiveClass : deleteClass
    const copy = {
        archive: {
            title: "¿Archivar la clase?",
            description: `«${clase.nombre}» dejará de aparecer en tu lista de clases. Sus datos se conservan, pero desde aquí no podrás volver a activarla.`,
            confirm: "Sí, archivar",
            done: "Clase archivada",
            error: "No se pudo archivar la clase",
        },
        delete: {
            title: "¿Eliminar la clase?",
            description: `Vas a eliminar «${clase.nombre}» con sus actividades, notas y asistencia. Esta acción no se puede deshacer.`,
            confirm: "Sí, eliminar",
            done: "Clase eliminada",
            error: "No se pudo eliminar la clase",
        },
    }

    const handleConfirm = async () => {
        if (!pending) return
        const action = pending
        try {
            await mutation.mutateAsync(classId)
            setPending(null)
            useClaseStore.getState().setActive(null)
            sileo.success({ title: copy[action].done })
            router.replace(`/w/${workspaceId}/classes`)
        } catch (err) {
            setPending(null)
            sileo.error({ title: copy[action].error, description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    return (
        <>
            <ul className="divide-y divide-border rounded-lg border border-border">
                <li className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="max-w-md space-y-1">
                        <p className="text-sm font-medium text-foreground">Archivar clase</p>
                        <p className="text-xs text-muted-foreground">
                            Sale de tu lista de clases. Los datos se conservan, pero desde aquí no se puede volver a activar.
                        </p>
                    </div>
                    <Button type="button" variant="outline" onClick={() => setPending("archive")}>
                        <Archive className="size-4" />
                        Archivar clase
                    </Button>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="max-w-md space-y-1">
                        <p className="text-sm font-medium text-foreground">Eliminar clase</p>
                        <p className="text-xs text-muted-foreground">
                            Se borran de forma permanente las actividades, las notas, la asistencia y los datos de esta clase.
                        </p>
                    </div>
                    <Button type="button" variant="destructive" onClick={() => setPending("delete")}>
                        <Trash2 className="size-4" />
                        Eliminar clase
                    </Button>
                </li>
            </ul>

            <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{pending ? copy[pending].title : ""}</DialogTitle>
                        <DialogDescription>{pending ? copy[pending].description : ""}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setPending(null)} disabled={mutation.isPending}>
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            variant={pending === "delete" ? "destructive" : "default"}
                            onClick={handleConfirm}
                            disabled={mutation.isPending}
                        >
                            {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
                            {pending ? copy[pending].confirm : ""}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
