"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { formatPeriodDate } from "@/lib/current-period"
import type { Clase } from "@/types/classes"
import type { AcademicPeriodOption } from "@/types/schedule-cycles"
import ScheduleCycleSetupModal from "../../attendance/schedule-cycle-setup-modal"
import CycleConfigModal from "../../attendance/cycle-config-modal"

export function AttendanceSection({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    const [selectedPeriodId, setSelectedPeriodId] = useState("")
    const [isScheduleOpen, setIsScheduleOpen] = useState(false)
    const [isDaysOffOpen, setIsDaysOffOpen] = useState(false)

    const periods: AcademicPeriodOption[] = useMemo(
        () =>
            (setup?.academicPeriods ?? [])
                .filter((p) => !!p.id)
                .map((p) => ({
                    id: p.id as string,
                    name: p.name,
                    periodNumber: p.periodNumber,
                    startDate: p.startDate?.slice(0, 10) ?? null,
                    endDate: p.endDate?.slice(0, 10) ?? null,
                })),
        [setup]
    )

    if (isLoading || !setup) {
        return <LenioLoader inline label="Cargando la configuración…" minHeight="10rem" />
    }

    if (periods.length === 0) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta clase aún no tiene periodos.</p>
    }

    const open = (periodId: string, kind: "schedule" | "daysOff") => {
        setSelectedPeriodId(periodId)
        if (kind === "schedule") setIsScheduleOpen(true)
        else setIsDaysOffOpen(true)
    }

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Cada periodo tiene su propio horario y sus días sin clase. Con eso Lenio prepara las sesiones para pasar lista.
            </p>

            <ul className="divide-y divide-border rounded-lg border border-border">
                {periods.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div>
                            <p className="text-sm font-medium text-foreground">{p.name}</p>
                            {p.startDate && p.endDate && (
                                <p className="text-xs text-muted-foreground">
                                    {formatPeriodDate(p.startDate)} al {formatPeriodDate(p.endDate)}
                                </p>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => open(p.id, "schedule")}>
                                Horario
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => open(p.id, "daysOff")}>
                                Días sin clase
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>

            <ScheduleCycleSetupModal
                open={isScheduleOpen}
                onOpenChange={setIsScheduleOpen}
                clase={clase}
                periods={periods}
                selectedPeriodId={selectedPeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />
            <CycleConfigModal
                open={isDaysOffOpen}
                onOpenChange={setIsDaysOffOpen}
                classId={classId}
                periods={periods}
                selectedPeriodId={selectedPeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />
        </div>
    )
}
