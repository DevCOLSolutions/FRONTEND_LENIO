"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { useModalStore } from "@/store/modal-store"
import { useMoveToTrash } from "@/hooks/repository/use-repository-trash"
import { Trash2 } from "lucide-react"

export function DeleteModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const moveToTrashMutation = useMoveToTrash()

    const handleConfirm = async () => {
        if (!data?.resourceId) return
        try {
            await moveToTrashMutation.mutateAsync(data.resourceId)
            close()
        } catch {
            // Error handled inside hook with toast
        }
    }

    const isPending = moveToTrashMutation.isPending
    const isFolder = data?.resourceType === "folder"

    return (
        <Dialog open={type === "delete"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader className="gap-2">
                    <div className="size-10 rounded-xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400 mb-1">
                        <Trash2 className="size-5" />
                    </div>
                    <DialogTitle className="text-lg">
                        ¿Enviar {isFolder ? "la carpeta" : "el archivo"} a la papelera?
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                        Estás a punto de enviar{" "}
                        <span className="font-semibold text-foreground">
                            &quot;{data?.resourceName || (isFolder ? "esta carpeta" : "este archivo")}&quot;
                        </span>{" "}
                        a la papelera. Se conservará por{" "}
                        <span className="font-semibold text-foreground">30 días</span> antes de su
                        eliminación permanente y automática.
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="mt-4 gap-2">
                    <Button variant="outline" onClick={close} disabled={isPending}>
                        Cancelar
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleConfirm}
                        disabled={isPending}
                        className="gap-1.5"
                    >
                        <Trash2 className="size-3.5" />
                        {isPending ? "Moviendo..." : "Mover a la papelera"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}