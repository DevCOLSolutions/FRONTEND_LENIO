"use client"

import { useState, useMemo } from "react"
import { Clase } from "@/types/classes"
import { AcademicPeriodOption } from "@/types/schedule-cycles"
import { useClassSchedule } from "@/hooks/classes/use-class-schedule"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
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
import CycleCalendarView from "./cycle-calendar-view"
import RecordAttendanceDialog, { RecordAttendanceModalData } from "./record-attendance-dialog"
import ScheduleCycleSetupModal from "./schedule-cycle-setup-modal"
import ScheduleSlotsModal from "./schedule-slots-modal"
import CycleConfigModal from "./cycle-config-modal"

interface AttendanceContainerProps {
    clase: Clase
}

export default function AttendanceContainer({ clase }: AttendanceContainerProps) {
    const classId = clase.id || clase.nanoId

    // 1. Horarios de la clase en el servidor
    const { data: serverSlots, isLoading: isLoadingSchedule } = useClassSchedule(classId)

    // 2. Períodos académicos configurados para la clase
    const { data: gradingSetup } = useClassGradingSetup(classId)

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

        return [
            { id: "period-1", name: "Primer Período", periodNumber: 1, startDate: null, endDate: null },
            { id: "period-2", name: "Segundo Período", periodNumber: 2, startDate: null, endDate: null },
            { id: "period-3", name: "Tercer Período", periodNumber: 3, startDate: null, endDate: null },
            { id: "period-4", name: "Cuarto Período", periodNumber: 4, startDate: null, endDate: null },
        ]
    }, [gradingSetup, clase])

    // Período activo
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")
    const activePeriodId = useMemo(() => {
        if (selectedPeriodId && periods.some((p) => p.id === selectedPeriodId)) {
            return selectedPeriodId
        }
        return periods[0]?.id || ""
    }, [selectedPeriodId, periods])

    // Estados de Modales
    const [isSetupModalOpen, setIsSetupModalOpen] = useState(false)
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
    const [isCycleConfigModalOpen, setIsCycleConfigModalOpen] = useState(false)

    // Diálogo de toma de asistencia
    const [recordModalData, setRecordModalData] = useState<RecordAttendanceModalData | null>(null)
    const [isRecordModalOpen, setIsRecordModalOpen] = useState(false)

    const handleOpenRecordAttendance = (modalData: RecordAttendanceModalData) => {
        setRecordModalData(modalData)
        setIsRecordModalOpen(true)
    }

    const handleQuickRecordAttendanceToday = () => {
        const todayStr = new Date().toISOString().split("T")[0] ?? ""
        setRecordModalData({
            date: todayStr,
            academicPeriodPublicId: activePeriodId,
            academicPeriodName: periods.find((p) => p.id === activePeriodId)?.name,
            slot: null,
            existingSession: null,
        })
        setIsRecordModalOpen(true)
    }

    const hasConfiguredSchedule = Boolean(serverSlots && serverSlots.length > 0)
    const hasBaseClassHorario = Boolean(clase.horario && clase.horario.length > 0)

    return (
        <div className="flex flex-col h-full overflow-y-auto px-6 py-5 gap-6">
            {isLoadingSchedule ? (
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
                            Aún no has configurado los horarios de esta clase
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Para proyectar el calendario de clases por ciclo rotativo y comenzar a tomar asistencia, define las franjas horarias semanales y el inicio del ciclo lectivo.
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
                            Configurar Horario y Ciclo Lectivo
                            <ArrowRight className="size-4 ml-0.5" />
                        </Button>
                    </div>
                </div>
            ) : (
                /* VISTA PRINCIPAL: Calendario Lectivo y Toma de Asistencia */
                <CycleCalendarView
                    classId={classId}
                    periods={periods}
                    selectedPeriodId={activePeriodId}
                    onSelectPeriodId={setSelectedPeriodId}
                    onOpenRecordAttendance={handleOpenRecordAttendance}
                    onOpenScheduleModal={() => setIsScheduleModalOpen(true)}
                    onOpenCycleConfigModal={() => setIsCycleConfigModalOpen(true)}
                    onQuickAttendanceToday={handleQuickRecordAttendanceToday}
                    onNavigateToCycleConfig={() => setIsCycleConfigModalOpen(true)}
                    onNavigateToSchedule={() => setIsScheduleModalOpen(true)}
                />
            )}

            {/* MODAL 1: Configuración Inicial Unificada (Ciclo + Horarios con importación) */}
            <ScheduleCycleSetupModal
                open={isSetupModalOpen}
                onOpenChange={setIsSetupModalOpen}
                clase={clase}
                periods={periods}
                selectedPeriodId={activePeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />

            {/* MODAL 2: Edición de Horarios Semanales */}
            <ScheduleSlotsModal
                open={isScheduleModalOpen}
                onOpenChange={setIsScheduleModalOpen}
                classId={classId}
            />

            {/* MODAL 3: Configuración de Ciclo y Festivos */}
            <CycleConfigModal
                open={isCycleConfigModalOpen}
                onOpenChange={setIsCycleConfigModalOpen}
                classId={classId}
                periods={periods}
                selectedPeriodId={activePeriodId}
                onSelectPeriodId={setSelectedPeriodId}
            />

            {/* MODAL 4: Toma de Asistencia */}
            <RecordAttendanceDialog
                open={isRecordModalOpen}
                onOpenChange={setIsRecordModalOpen}
                classId={classId}
                modalData={recordModalData}
            />
        </div>
    )
}