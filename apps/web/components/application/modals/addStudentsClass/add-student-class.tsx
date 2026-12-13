"use client"

import {
    Dialog,
    DialogContent,
} from "@workspace/ui/components/dialog"
import { useModalStore } from "@/store/modal-store"
import ManualMethod from "./manual-method"

export function AddStudentClassModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)

    return (
        <Dialog
            open={type === "add-student-class"}
            onOpenChange={(open) => {
                if (!open) {
                    close()
                }
            }}
        >
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <ManualMethod onClose={close} data={data} />
            </DialogContent>
        </Dialog>
    )
}