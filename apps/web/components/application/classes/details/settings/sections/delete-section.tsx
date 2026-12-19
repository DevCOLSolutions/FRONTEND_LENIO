"use client"

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Archive, ArchiveRestore, Loader2, Trash2 } from "lucide-react"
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
import { useArchiveClass, useDeleteClass, useUnarchiveClass } from "@/hooks/classes/use-delete-class"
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
    const unarchiveClass = useUnarchiveClass()
    const isArchived = clase.estado === "archivada"

    const mutation = pending === "archive" ? archiveClass : deleteClass
    const copy = {
        archive: {
            title: "¿Archivar la clase?",
            description: `«${clase.nombre}» dejará de aparecer en tu lista de clases. Sus datos se conservan y la puedes restaurar cuando quieras desde la lista de clases.`,
            confirm: "Sí, archivar",
            done: "Clase archivada",
            error: "No se pudo archivar la clase",
        },
        delete: {
            title: "¿Eliminar la clase?",
            description: `«${clase.nombre}» pasará a la papelera del espacio con sus actividades, notas y asistencia. Durante unos días el propietario o un administrador puede recuperarla; después se borra para siempre.`,
            confirm: "Sí, eliminar",
            done: "Clase enviada a la papelera",
            error: "No se pudo eliminar la clase",
        },
    }

    const handleConfirm = async () => {
        if (!pending) return
        const action = pending
        try {
            await mutation.mutateAsync(classId)
            // Primero se sale de la clase: ya no existe (o está archivada), así que no hay nada más que mostrar aquí.
            router.replace(`/w/${workspaceId}/classes`)
            setPending(null)
            sileo.success({ title: copy[action].done })
        } catch (err) {
            setPending(null)
            sileo.error({ title: copy[action].error, description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    const handleRestore = async () => {
        try {
            await unarchiveClass.mutateAsync(classId)
            useClaseStore.getState().setActive({ ...clase, estado: "activa", isArchived: false })
            sileo.success({ title: "Clase restaurada" })
        } catch (err) {
            sileo.error({ title: "No se pudo restaurar la clase", description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    return (
        <>
            <ul className="divide-y divide-border rounded-lg border border-border">
                {isArchived ? (
                    <li className="flex flex-wrap items-center justify-between gap-4 p-4">
                        <div className="max-w-md space-y-1">
                            <p className="text-sm font-medium text-foreground">Restaurar clase</p>
                            <p className="text-xs text-muted-foreground">
                                La clase está archivada y en solo lectura. Al restaurarla vuelve a tu lista y se puede editar.
                            </p>
                        </div>
                        <Button type="button" variant="outline" onClick={handleRestore} disabled={unarchiveClass.isPending}>
                            {unarchiveClass.isPending ? <Loader2 className="size-4 animate-spin" /> : <ArchiveRestore className="size-4" />}
                            Restaurar clase
                        </Button>
                    </li>
                ) : (
                    <li className="flex flex-wrap items-center justify-between gap-4 p-4">
                        <div className="max-w-md space-y-1">
                            <p className="text-sm font-medium text-foreground">Archivar clase</p>
                            <p className="text-xs text-muted-foreground">
                                Pasa a modo solo lectura y se conserva con todos sus datos. Puedes restaurarla cuando quieras.
                            </p>
                        </div>
                        <Button type="button" variant="outline" onClick={() => setPending("archive")}>
                            <Archive className="size-4" />
                            Archivar clase
                        </Button>
                    </li>
                )}
                <li className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="max-w-md space-y-1">
                        <p className="text-sm font-medium text-foreground">Eliminar clase</p>
                        <p className="text-xs text-muted-foreground">
                            Pasa a la papelera del espacio con sus actividades, notas y asistencia. El propietario o un administrador puede recuperarla durante unos días; después se borra para siempre.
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
