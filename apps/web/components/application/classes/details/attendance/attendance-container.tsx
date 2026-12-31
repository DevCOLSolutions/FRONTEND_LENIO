"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useState, useMemo } from "react"
import { Clase } from "@/types/classes"
import { AcademicPeriodOption } from "@/types/schedule-cycles"
import { useClassSchedule } from "@/hooks/classes/use-class-schedule"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useToday } from "@/hooks/use-today"
import { suggestPeriod } from "@/lib/current-period"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"
import AttendanceWeekView from "./attendance-week-view"
import AttendanceListModal from "./attendance-list-modal"
import RecordAttendanceDialog, { RecordAttendanceModalData } from "./record-attendance-dialog"
import ScheduleCycleSetupModal from "./schedule-cycle-setup-modal"
import CycleConfigModal from "./cycle-config-modal"

interface AttendanceContainerProps {
    clase: Clase
}

export default function AttendanceContainer({ clase }: AttendanceContainerProps) {
    const classId = clase.id || clase.nanoId

    // Períodos académicos configurados para la clase
    const { data: gradingSetup, isLoading: isLoadingSetup } = useClassGradingSetup(classId)

    const periods: AcademicPeriodOption[] = useMemo(() => {
        interface LegacyAcademicPeriod {
            id?: string | null
            publicId?: string | null
            name: string
            periodNumber: number
            startDate?: string | null
            endDate?: string | null
        }

        const legacyClase = clase as Clase & {
            academicPeriods?: LegacyAcademicPeriod[] | null
            periods?: LegacyAcademicPeriod[] | null
        }

        const rawPeriods =
            (gradingSetup?.academicPeriods && gradingSetup.academicPeriods.length > 0 ? gradingSetup.academicPeriods : null) ||
            (legacyClase.academicPeriods && legacyClase.academicPeriods.length > 0 ? legacyClase.academicPeriods : null) ||
            (legacyClase.periods && legacyClase.periods.length > 0 ? legacyClase.periods : null)

        if (rawPeriods && rawPeriods.length > 0) {
            return rawPeriods.map((p) => ({
                id: (p as any).id || (p as any).publicId || String(p.periodNumber),
                name: p.name || `Período ${p.periodNumber}`,
                periodNumber: p.periodNumber,
                startDate: p.startDate ? (p.startDate.includes("T") ? p.startDate.split("T")[0] : p.startDate) : null,
                endDate: p.endDate ? (p.endDate.includes("T") ? p.endDate.split("T")[0] : p.endDate) : null,
            }))
        }

        return []
    }, [gradingSetup, clase])

    // Período activo: el que eligió el usuario al abrir un ajuste; si no, el periodo en curso
    const today = useToday()
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")
    const activePeriodId = useMemo(() => {
        if (selectedPeriodId && periods.some((p) => p.id === selectedPeriodId)) {
            return selectedPeriodId
        }
        return suggestPeriod(periods, today)?.id ?? periods[0]?.id ?? ""
    }, [selectedPeriodId, periods, today])

    // Horario del periodo activo (cada periodo tiene el suyo)
    const { data: serverSlots, isLoading: isLoadingSchedule } = useClassSchedule(classId, activePeriodId)

    const isConsulting = clase.canEdit === false

    // Estados de Modales
    const [isSetupModalOpen, setIsSetupModalOpen] = useState(false)
    const [isCycleConfigModalOpen, setIsCycleConfigModalOpen] = useState(false)
    const [isListOpen, setIsListOpen] = useState(false)

    // Diálogo de toma de asistencia
    const [recordModalData, setRecordModalData] = useState<RecordAttendanceModalData | null>(null)
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false)

    const handleOpenRecordAttendance = (modalData: RecordAttendanceModalData) => {
        setRecordModalData(modalData)
        setIsRecordModalOpen(true)
    }

    const hasConfiguredSchedule = Boolean(serverSlots && serverSlots.length > 0)

    return (
        <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-6">
            {isLoadingSetup || isLoadingSchedule ? (
                <LenioLoader area="attendance" />
            ) : !hasConfiguredSchedule ? (
                <ListEmptyState
                    illustration={
                        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                        <img src="/iconos-lenio/configsclase/horario.png" alt="" aria-hidden="true" className="h-32 w-auto max-w-none object-contain" />
                    }
                    className="py-16 [&>div:first-child]:size-32"
                    title={isConsulting ? "Esta clase aún no tiene horario" : "Define el horario para tomar asistencia"}
                    description={isConsulting ? "La asistencia aparecerá aquí cuando su docente la tome." : "Indica los días y horas en que das esta clase. Con eso Lenio prepara cada sesión y puedes pasar lista en un clic."}
                    action={!isConsulting &&
                        <Button className="h-10 px-5 text-sm" onClick={() => setIsSetupModalOpen(true)}>
                            Configurar horario
                        </Button>
                    }
                />
            ) : (
                /* VISTA PRINCIPAL: semana de clases y toma de asistencia */
                <AttendanceWeekView
                    classId={classId}
                    periods={periods}
                    onOpenList={() => setIsListOpen(true)}
                    onOpenRecordAttendance={handleOpenRecordAttendance}
                    onOpenSchedule={(periodId) => {
                        if (periodId) setSelectedPeriodId(periodId)
                        setIsSetupModalOpen(true)
                    }}
                    onOpenDaysOff={(periodId) => {
                        if (periodId) setSelectedPeriodId(periodId)
                        setIsCycleConfigModalOpen(true)
                    }}
                />
            )}

            {/* MODAL 1: Horario del periodo (tipo de calendario + franjas) */}
            <ScheduleCycleSetupModal
                open={isSetupModalOpen}
                onOpenChange={setIsSetupModalOpen}
                clase={clase}
                periods={periods}
                selectedPeriodId={activePeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />

            {/* MODAL 2: Días sin clase y excepciones de la clase */}
            <CycleConfigModal
                open={isCycleConfigModalOpen}
                onOpenChange={setIsCycleConfigModalOpen}
                classId={classId}
                periods={periods}
                selectedPeriodId={activePeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />

            {/* MODAL: lista completa de asistencia */}
            <AttendanceListModal open={isListOpen} onOpenChange={setIsListOpen} classId={classId} periods={periods} />

            {/* MODAL 3: Toma de Asistencia */}
            <RecordAttendanceDialog
                open={isRecordModalOpen}
                onOpenChange={setIsRecordModalOpen}
                classId={classId}
                modalData={recordModalData}
            />
        </div>
    )
}