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
            <DialogContent className="flex h-[min(44rem,90vh)] flex-col gap-4 rounded-2xl bg-popover sm:max-w-2xl">
                <ManualMethod onClose={close} data={data} />
            </DialogContent>
        </Dialog>
    )
}