"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@workspace/ui/components/dialog"
import CycleConfigTab from "./cycle-config-tab"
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
            <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Días sin clase</DialogTitle>
                    <DialogDescription>
                        Los festivos del colegio y las excepciones de esta clase en cada periodo.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto">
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
