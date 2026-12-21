"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useModalStore } from "@/store/modal-store"
import { useEmptyTrash } from "@/hooks/repository/use-repository-trash"

/** Vaciar la papelera completa. */
export function EmptyTrashModal() {
    const { type, close } = useModalStore()
    const emptyTrash = useEmptyTrash()

    const handleConfirm = async () => {
        try {
            await emptyTrash.mutateAsync()
            close()
        } catch {
            // El aviso del error lo muestra el hook
        }
    }

    return (
        <ConfirmDialog
            open={type === "empty-trash"}
            onOpenChange={(open) => !open && close()}
            title="¿Vaciar la papelera?"
            tag="Vaciar papelera"
            description="Se borran para siempre todos los archivos y carpetas que están en la papelera. Después no los podrás recuperar."
            confirmText="Vaciar papelera"
            confirmLabel="Vaciar papelera"
            variant="destructive"
            isPending={emptyTrash.isPending}
            onConfirm={handleConfirm}
        />
    )
}
