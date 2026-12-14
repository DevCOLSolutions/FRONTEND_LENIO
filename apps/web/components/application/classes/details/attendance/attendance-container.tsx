"use client"

import { useState, useMemo } from "react"
import { Clase } from "@/types/classes"
import { AcademicPeriodOption } from "@/types/schedule-cycles"
import { useClassSchedule } from "@/hooks/classes/use-class-schedule"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useToday } from "@/hooks/use-today"
import { suggestPeriod } from "@/lib/current-period"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Clock,
    CalendarDays,
    Sparkles,
    CalendarCog,
    ArrowRight,
} from "lucide-react"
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
    const hasBaseClassHorario = Boolean(clase.horario && clase.horario.length > 0)

    return (
        <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-6">
            {isLoadingSetup || isLoadingSchedule ? (
                /* Skeleton de carga inicial */
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Skeleton className="h-8 w-64 rounded-xl" />
                        <Skeleton className="h-4 w-96 rounded-xl" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-28 rounded-2xl" />
                        ))}
                    </div>
                    <div className="space-y-3">
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-20 rounded-2xl" />
                        ))}
                    </div>
                </div>
            ) : !hasConfiguredSchedule ? (
                /* ESTADO VACÍO ELEGANTE: Cuando no hay horarios configurados */
                <div className="flex flex-col items-center justify-center min-h-[500px] p-8 border border-dashed rounded-3xl bg-gradient-to-b from-card/80 to-card/30 text-center space-y-6 shadow-xs my-auto max-w-3xl mx-auto w-full">
                    {/* Icono con halo brillante */}
                    <div className="relative">
                        <div className="size-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                            <Clock className="size-10 text-primary animate-pulse" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 size-8 rounded-full bg-background border border-border flex items-center justify-center shadow-xs">
                            <CalendarDays className="size-4 text-primary" />
                        </div>
                    </div>

                    {/* Texto descriptivo */}
                    <div className="space-y-2 max-w-md">
                        <h3 className="text-xl font-bold tracking-tight text-foreground">
                            Define el horario para tomar asistencia
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Indica los días y horas en que das esta clase y cuándo empieza el periodo. Con eso, Lenio prepara cada sesión y puedes pasar lista en un clic.
                        </p>
                    </div>

                    {/* Banner informativo si la clase tiene horarios base detectados */}
                    {hasBaseClassHorario && (
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-primary/5 border border-primary/20 text-left max-w-lg w-full">
                            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                <Sparkles className="size-4 text-primary" />
                            </div>
                            <div className="space-y-0.5 min-w-0">
                                <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                                    <span>Horarios base detectados</span>
                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                        {clase.horario?.length} {clase.horario?.length === 1 ? "sesión" : "sesiones"}
                                    </Badge>
                                </p>
                                <p className="text-[11px] text-muted-foreground truncate">
                                    {clase.horario
                                        ?.map((h) => `${h.dia} (${h.horaInicio}-${h.horaFin})`)
                                        .join(" • ")}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Botón Principal para Abrir el Modal */}
                    <div className="pt-2">
                        <Button
                            size="lg"
                            onClick={() => setIsSetupModalOpen(true)}
                            className="gap-2 text-sm font-semibold shadow-md shadow-primary/20 h-11 px-6 rounded-xl"
                        >
                            <CalendarCog className="size-4" />
                            Configurar horario
                            <ArrowRight className="size-4 ml-0.5" />
                        </Button>
                    </div>
                </div>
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