"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@workspace/ui/components/dialog"
import ScheduleSlotsTab from "./schedule-slots-tab"
import { Clock } from "lucide-react"

interface ScheduleSlotsModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
}

export default function ScheduleSlotsModal({
    open,
    onOpenChange,
    classId,
}: ScheduleSlotsModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden"
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="p-5 pb-3 border-b bg-muted/20">
                    <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Clock className="size-4" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Horario Semanal de la Clase
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                Edita las franjas horarias de clase para cada día de la semana escolar (Día 1 al 5).
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 flex-1 overflow-y-auto">
                    <ScheduleSlotsTab classId={classId} />
                </div>
            </DialogContent>
        </Dialog>
    )
}
