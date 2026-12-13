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
import { useEmptyTrash } from "@/hooks/repository/use-repository-trash"
import { Flame } from "lucide-react"

export function EmptyTrashModal() {
    const { type, close } = useModalStore()
    const emptyTrashMutation = useEmptyTrash()

    const handleConfirm = async () => {
        try {
            await emptyTrashMutation.mutateAsync()
            close()
        } catch {
            // Error handled inside hook with toast
        }
    }

    const isPending = emptyTrashMutation.isPending

    return (
        <Dialog open={type === "empty-trash"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader className="gap-2">
                    <div className="size-10 rounded-xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center text-red-600 dark:text-red-400 mb-1">
                        <Flame className="size-5" />
                    </div>
                    <DialogTitle className="text-lg text-red-600 dark:text-red-400">
                        ¿Vaciar toda la papelera?
                    </DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                        ¿Estás seguro de vaciar la papelera? Se eliminarán de forma{" "}
                        <strong className="text-red-600 dark:text-red-400 font-semibold">
                            irreversible y definitiva
                        </strong>{" "}
                        todos los archivos y carpetas contenidos. No podrás recuperarlos.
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
                        {isPending ? "Vaciando..." : "Vaciar papelera"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
