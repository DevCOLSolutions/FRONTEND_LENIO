"use client"

import { useTransition } from "react"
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

export function DeleteModal() {
    const { type, data, close } = useModalStore()
    const [isPending, startTransition] = useTransition()

    const handleConfirm = () => {
        startTransition(async () => {
            // cuando el backend esté listo:
            // await deleteItem(data.resourceId!)
            console.log("Eliminar:", data.resourceId)
            close()
        })
    }

    return (
        <Dialog open={type === "delete"} onOpenChange={close}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>¿Eliminar {data.resourceType === "folder" ? "carpeta" : "archivo"}?</DialogTitle>
                    <DialogDescription>
                        Estás a punto de eliminar{" "}
                        <span className="font-medium text-foreground">
                            "{data.resourceName}"
                        </span>
                        .

                        <h1>El archivo irá a la papelera y se eliminará permanentemente después de 30 días.</h1>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={close} disabled={isPending}>
                        Cancelar
                    </Button>
                    <Button variant="destructive" onClick={handleConfirm} disabled={isPending}>
                        {isPending ? "Eliminando..." : "Eliminar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}