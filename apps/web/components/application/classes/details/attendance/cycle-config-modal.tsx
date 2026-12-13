"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@workspace/ui/components/dialog"
import CycleConfigTab from "./cycle-config-tab"
import { CalendarCog } from "lucide-react"
import { AcademicPeriodOption } from "@/types/schedule-cycles"

interface CycleConfigModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
}

export default function CycleConfigModal({
    open,
    onOpenChange,
    classId,
    periods,
    selectedPeriodId,
    onSelectPeriodId,
}: CycleConfigModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden"
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="p-5 pb-3 border-b bg-muted/20">
                    <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <CalendarCog className="size-4" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Configuración de Ciclo y Festivos
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                Ajusta la fecha de inicio, día base del ciclo y administra excepciones o festivos del período.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 flex-1 overflow-y-auto">
                    <CycleConfigTab
                        classId={classId}
                        periods={periods}
                        selectedPeriodId={selectedPeriodId}
                        onSelectPeriodId={onSelectPeriodId}
                    />
                </div>
            </DialogContent>
        </Dialog>
    )
}
