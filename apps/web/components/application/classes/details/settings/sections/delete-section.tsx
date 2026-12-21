"use client"

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Archive, ArchiveRestore, Loader2, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Clase } from "@/types/classes"
import { useArchiveClass, useDeleteClass, useUnarchiveClass } from "@/hooks/classes/use-delete-class"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useClaseStore } from "@/store/class-store"
import { getApiErrorMessage } from "@/lib/api/translator"
import { classNotices } from "@/lib/class-notices"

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
            title: "¿Archivar tu clase?",
            description: (
                <>
                    <span className="font-medium text-foreground">{clase.nombre}</span> deja de salir en tu lista de clases, pero sus datos se quedan
                    guardados. La puedes recuperar cuando quieras.
                </>
            ),
            warning: undefined,
            confirm: "Archivar clase",
        },
        delete: {
            title: "¿Eliminar tu clase?",
            description: (
                <>
                    <span className="font-medium text-foreground">{clase.nombre}</span> pasa a la papelera del espacio con sus actividades, notas y
                    asistencia.
                </>
            ),
            warning: {
                title: "Se borra para siempre",
                description: "Durante unos días el propietario o un administrador la puede recuperar; después no.",
            },
            confirm: "Eliminar clase",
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
            if (action === "archive") classNotices.archived(clase.nombre)
            else classNotices.deleted(clase.nombre)
        } catch (err) {
            setPending(null)
            const reason = getApiErrorMessage(err, "Inténtalo otra vez en un momento.")
            if (action === "archive") classNotices.archiveFailed(reason)
            else classNotices.deleteFailed(reason)
        }
    }

    const handleRestore = async () => {
        try {
            await unarchiveClass.mutateAsync(classId)
            useClaseStore.getState().setActive({ ...clase, estado: "activa", isArchived: false })
            classNotices.restored(clase.nombre)
        } catch (err) {
            classNotices.restoreFailed(getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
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
                            Pasa a la papelera del espacio con sus actividades, notas y asistencia. El propietario o un administrador puede
                            recuperarla durante unos días; después se borra para siempre.
                        </p>
                    </div>
                    <Button type="button" variant="destructive" onClick={() => setPending("delete")}>
                        <Trash2 className="size-4" />
                        Eliminar clase
                    </Button>
                </li>
            </ul>

            <ConfirmDialog
                open={pending !== null}
                onOpenChange={(open) => !open && setPending(null)}
                title={pending ? copy[pending].title : ""}
                description={pending ? copy[pending].description : undefined}
                warning={pending ? copy[pending].warning : undefined}
                confirmLabel={pending ? copy[pending].confirm : undefined}
                variant={pending === "delete" ? "destructive" : "default"}
                isPending={mutation.isPending}
                onConfirm={handleConfirm}
            />
        </>
    )
}
