"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useModalStore } from "@/store/modal-store"
import { useHardDeleteTrashNode } from "@/hooks/repository/use-repository-trash"

/** Borrar para siempre algo que está en la papelera. */
export function HardDeleteModal() {
    const { type, data, close } = useModalStore()
    const hardDelete = useHardDeleteTrashNode()

    const isFolder = data?.resourceType === "folder"
    const name = data?.resourceName || (isFolder ? "esta carpeta" : "este archivo")

    const handleConfirm = async () => {
        if (!data?.resourceId) return
        try {
            await hardDelete.mutateAsync({ nodeId: data.resourceId, name: data.resourceName, isFolder })
            close()
        } catch {
            // El aviso del error lo muestra el hook
        }
    }

    return (
        <ConfirmDialog
            open={type === "hard-delete"}
            onOpenChange={(open) => !open && close()}
            title="¿Borrar para siempre?"
            description={
                <>
                    Vas a borrar <span className="font-medium text-foreground">{name}</span> de la papelera.
                </>
            }
            warning={{
                title: "No se puede deshacer",
                description: isFolder ? "Se borra la carpeta con todo lo que tiene dentro." : "Después no la podrás recuperar.",
            }}
            confirmLabel="Borrar para siempre"
            variant="destructive"
            isPending={hardDelete.isPending}
            onConfirm={handleConfirm}
        />
    )
}
