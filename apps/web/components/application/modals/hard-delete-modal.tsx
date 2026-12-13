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
import { useHardDeleteTrashNode } from "@/hooks/repository/use-repository-trash"
import { AlertTriangle } from "lucide-react"

export function HardDeleteModal() {
    const { type, data, close } = useModalStore()
    const hardDeleteMutation = useHardDeleteTrashNode()

    const handleConfirm = async () => {
        if (!data?.resourceId) return
        try {
            await hardDeleteMutation.mutateAsync(data.resourceId)
            close()
        } catch {
            // Error handled inside hook with toast
        }
    }

    const isPending = hardDeleteMutation.isPending
    const isFolder = data?.resourceType === "folder"

    return (
        <Dialog open={type === "hard-delete"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader className="gap-2">
                    <div className="size-10 rounded-xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400 mb-1">
                        <AlertTriangle className="size-5" />
                    </div>
                    <DialogTitle className="text-lg text-red-600 dark:text-red-400">
                        ¿Eliminar definitivamente?
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                        Esta acción{" "}
                        <strong className="text-red-600 dark:text-red-400 font-semibold">
                            no se puede deshacer
                        </strong>
                        .{" "}
                        <span className="font-semibold text-foreground">
                            &quot;{data?.resourceName || (isFolder ? "esta carpeta" : "este archivo")}&quot;
                        </span>{" "}
                        y todo su contenido se borrarán de forma permanente e irreversible de los
                        servidores.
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
                        className="bg-red-600 hover:bg-red-700 text-white"
                    >
                        {isPending ? "Borrando..." : "Eliminar para siempre"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
