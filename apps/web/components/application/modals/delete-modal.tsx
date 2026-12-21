"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useModalStore } from "@/store/modal-store"
import { useMoveToTrash } from "@/hooks/repository/use-repository-trash"

/** Mandar una carpeta o un archivo a la papelera. */
export function DeleteModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const moveToTrash = useMoveToTrash()

    const isFolder = data?.resourceType === "folder"
    const count = isFolder ? (data?.childrenCount ?? 0) : 0
    const name = data?.resourceName || (isFolder ? "esta carpeta" : "este archivo")

    const handleConfirm = async () => {
        if (!data?.resourceId) return
        try {
            await moveToTrash.mutateAsync({ nodeId: data.resourceId, name: data.resourceName, isFolder })
            close()
        } catch {
            // El aviso del error lo muestra el hook
        }
    }

    return (
        <ConfirmDialog
            open={type === "delete"}
            onOpenChange={(open) => !open && close()}
            title={isFolder ? "¿Mandar esta carpeta a la papelera?" : "¿Mandar este archivo a la papelera?"}
            description={
                <>
                    <span className="font-medium text-foreground">{name}</span> se guarda en la papelera durante 30 días. En ese tiempo la puedes
                    recuperar.
                    {count > 0 && ` Tiene ${count === 1 ? "1 elemento" : `${count} elementos`} adentro, y se ${count === 1 ? "va" : "van"} con ella.`}
                </>
            }
            tag="Papelera"
            confirmLabel="Mandar a la papelera"
            variant="destructive"
            isPending={moveToTrash.isPending}
            onConfirm={handleConfirm}
        />
    )
}
