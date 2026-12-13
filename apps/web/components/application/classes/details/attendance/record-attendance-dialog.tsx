"use client"

import { useState, useEffect, useMemo } from "react"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useRecordClassAttendance } from "@/hooks/classes/use-class-attendance"
import {
    ClassScheduleSlotResponse,
    ClassAttendanceSessionResponse,
    ATTENDANCE_STATUSES,
    RecordClassAttendanceRequest,
    DAYS_OF_WEEK_MAP,
    CYCLE_DAYS_MAP,
} from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import {
    ClipboardList,
    Clock,
    CheckCircle2,
    Calendar,
    DoorOpen,
    Save,
    RotateCw,
    MessageSquare,
    CheckCheck,
    XCircle,
    UserCheck,
    Search,
    AlertCircle,
} from "lucide-react"

export interface RecordAttendanceModalData {
    date: string // "YYYY-MM-DD"
    dayOfWeek?: number
    cycleDayNumber?: number | null
    academicPeriodPublicId?: string | null
    academicPeriodName?: string | null
    slot?: ClassScheduleSlotResponse | null
    existingSession?: ClassAttendanceSessionResponse | null
}

interface RecordAttendanceDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    modalData: RecordAttendanceModalData | null
}

interface StudentAttendanceState {
    studentPublicId: string
    statusCode: string
    remarks: string
}

export default function RecordAttendanceDialog({
    open,
    onOpenChange,
    classId,
    modalData,
}: RecordAttendanceDialogProps) {
    const { data: studentsData, isLoading: isLoadingStudents } = useEstudiantes(classId)
    const recordAttendanceMutation = useRecordClassAttendance(classId)

    const [topic, setTopic] = useState("")
    const [attendanceMap, setAttendanceMap] = useState<Record<string, StudentAttendanceState>>({})
    const [searchTerm, setSearchTerm] = useState("")
    const [expandedRemarks, setExpandedRemarks] = useState<Record<string, boolean>>({})

    const students = studentsData?.items ?? []

    // Inicializar datos al abrir modal
    useEffect(() => {
        if (!open || !modalData) return

        setSearchTerm("")
        setTopic(modalData.existingSession?.topic ?? "")

        const initialMap: Record<string, StudentAttendanceState> = {}
        const initialRemarksExpanded: Record<string, boolean> = {}

        if (modalData.existingSession?.records && modalData.existingSession.records.length > 0) {
            // Cargar datos previos
            for (const rec of modalData.existingSession.records) {
                initialMap[rec.studentId] = {
                    studentPublicId: rec.studentId,
                    statusCode: rec.statusCode || "PRESENT",
                    remarks: rec.remarks || "",
                }
                if (rec.remarks) {
                    initialRemarksExpanded[rec.studentId] = true
                }
            }
        } else {
            // Por defecto todos presentes
            for (const std of students) {
                const id = std.id || (std as any).studentId || (std as any).publicId
                initialMap[id] = {
                    studentPublicId: id,
                    statusCode: "PRESENT",
                    remarks: "",
                }
            }
        }

        setAttendanceMap(initialMap)
        setExpandedRemarks(initialRemarksExpanded)
    }, [open, modalData, students])

    // Filtro de búsqueda
    const filteredStudents = useMemo(() => {
        if (!searchTerm.trim()) return students
        const q = searchTerm.toLowerCase()
        return students.filter(
            (s) =>
                s.nombre?.toLowerCase().includes(q) ||
                s.codigo?.toLowerCase().includes(q) ||
                (s as any).studentCode?.toLowerCase().includes(q)
        )
    }, [students, searchTerm])

    // Estadísticas en tiempo real
    const stats = useMemo(() => {
        let present = 0
        let late = 0
        let absent = 0
        let excused = 0

        Object.values(attendanceMap).forEach((st) => {
            if (st.statusCode === "PRESENT") present++
            else if (st.statusCode === "LATE") late++
            else if (st.statusCode === "ABSENT") absent++
            else if (st.statusCode === "EXCUSED") excused++
        })

        return {
            total: students.length,
            present,
            late,
            absent,
            excused,
        }
    }, [attendanceMap, students.length])

    const handleSetAllStatus = (code: string) => {
        setAttendanceMap((prev) => {
            const next = { ...prev }
            for (const std of students) {
                const id = std.id || (std as any).studentId || (std as any).publicId
                next[id] = {
                    ...(next[id] || { studentPublicId: id, remarks: "" }),
                    statusCode: code,
                }
            }
            return next
        })
    }

    const handleStudentStatusChange = (studentId: string, statusCode: string) => {
        setAttendanceMap((prev) => ({
            ...prev,
            [studentId]: {
                ...(prev[studentId] || { studentPublicId: studentId, remarks: "" }),
                statusCode,
            },
        }))
    }

    const handleStudentRemarksChange = (studentId: string, remarks: string) => {
        setAttendanceMap((prev) => ({
            ...prev,
            [studentId]: {
                ...(prev[studentId] || { studentPublicId: studentId, statusCode: "PRESENT" }),
                remarks,
            },
        }))
    }

    const toggleRemarkExpand = (studentId: string) => {
        setExpandedRemarks((prev) => ({
            ...prev,
            [studentId]: !prev[studentId],
        }))
    }

    const handleSave = () => {
        if (!modalData?.date) return

        const formattedSlotTimes = modalData.slot
            ? {
                  startTime: modalData.slot.startTime.substring(0, 5),
                  endTime: modalData.slot.endTime.substring(0, 5),
              }
            : {}

        const attendanceList = students.map((std) => {
            const id = std.id || (std as any).studentId || (std as any).publicId
            const st = attendanceMap[id] || { studentPublicId: id, statusCode: "PRESENT", remarks: "" }
            return {
                studentPublicId: id,
                statusCode: st.statusCode,
                remarks: st.remarks.trim() ? st.remarks.trim() : null,
            }
        })

        const payload: RecordClassAttendanceRequest = {
            date: modalData.date,
            topic: topic.trim() ? topic.trim() : null,
            academicPeriodPublicId: modalData.academicPeriodPublicId ?? null,
            scheduleSlotPublicId: modalData.slot?.id ?? null,
            startTime: formattedSlotTimes.startTime ?? null,
            endTime: formattedSlotTimes.endTime ?? null,
            attendance: attendanceList,
        }

        recordAttendanceMutation.mutate(payload, {
            onSuccess: () => {
                onOpenChange(false)
            },
        })
    }

    if (!modalData) return null

    const startTimeFmt = modalData.slot?.startTime.substring(0, 5)
    const endTimeFmt = modalData.slot?.endTime.substring(0, 5)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden"
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                {/* Cabecera del diálogo */}
                <DialogHeader className="p-5 pb-4 border-b bg-muted/30">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                <ClipboardList className="size-5 text-primary" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-semibold text-foreground flex items-center gap-2">
                                    <span>Toma de Asistencia</span>
                                    {modalData.cycleDayNumber && (
                                        <Badge variant="secondary" className="text-xs">
                                            {CYCLE_DAYS_MAP[modalData.cycleDayNumber] || `Día ${modalData.cycleDayNumber}`}
                                        </Badge>
                                    )}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="size-3" />
                                        {modalData.date}
                                        {modalData.dayOfWeek && ` (${DAYS_OF_WEEK_MAP[modalData.dayOfWeek]})`}
                                    </span>
                                    {startTimeFmt && endTimeFmt && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center gap-1 font-mono">
                                                <Clock className="size-3" />
                                                {startTimeFmt} - {endTimeFmt}
                                            </span>
                                        </>
                                    )}
                                    {modalData.slot?.room && (
                                        <>
                                            <span>•</span>
                                            <span className="flex items-center gap-1 truncate max-w-[150px]">
                                                <DoorOpen className="size-3" />
                                                {modalData.slot.room}
                                            </span>
                                        </>
                                    )}
                                </DialogDescription>
                            </div>
                        </div>

                        {modalData.academicPeriodName && (
                            <Badge variant="outline" className="hidden sm:inline-flex text-xs bg-background">
                                {modalData.academicPeriodName}
                            </Badge>
                        )}
                    </div>
                </DialogHeader>

                {/* Contenido scrolleable */}
                <div className="p-5 flex-1 overflow-y-auto space-y-4">
                    {/* Campo Tema de la Clase */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                            Tema o contenido de la sesión <span className="text-muted-foreground font-normal">(Opcional)</span>
                        </label>
                        <Input
                            placeholder="Ej. Introducción a funciones cuadráticas, Repaso de examen..."
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            maxLength={150}
                            className="bg-background"
                        />
                    </div>

                    {/* Barra de estadísticas y atajos masivos */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-card border">
                        <div className="flex items-center gap-3 text-xs flex-wrap">
                            <span className="text-muted-foreground font-medium">Total: {stats.total}</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                {stats.present} Presentes
                            </span>
                            <span className="text-amber-600 dark:text-amber-400 font-medium">
                                {stats.late} Tardanzas
                            </span>
                            <span className="text-red-600 dark:text-red-400 font-medium">
                                {stats.absent} Ausentes
                            </span>
                            {stats.excused > 0 && (
                                <span className="text-blue-600 dark:text-blue-400 font-medium">
                                    {stats.excused} Justificados
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-auto">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs gap-1 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                                onClick={() => handleSetAllStatus("PRESENT")}
                            >
                                <CheckCheck className="size-3" />
                                Todos Presentes
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 text-xs gap-1 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                                onClick={() => handleSetAllStatus("ABSENT")}
                            >
                                <XCircle className="size-3" />
                                Todos Ausentes
                            </Button>
                        </div>
                    </div>

                    {/* Buscador de estudiantes */}
                    <div className="relative">
                        <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Buscar estudiante por nombre o código..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-8 bg-background"
                        />
                    </div>

                    {/* Lista de estudiantes */}
                    <div className="space-y-2">
                        {isLoadingStudents ? (
                            <div className="space-y-2">
                                {[1, 2, 3, 4].map((i) => (
                                    <Skeleton key={i} className="h-14 rounded-xl" />
                                ))}
                            </div>
                        ) : filteredStudents.length === 0 ? (
                            <div className="p-8 border border-dashed rounded-xl text-center space-y-2">
                                <AlertCircle className="size-6 text-muted-foreground/40 mx-auto" />
                                <p className="text-xs text-muted-foreground">
                                    {students.length === 0
                                        ? "No hay estudiantes matriculados en esta clase."
                                        : "No se encontraron estudiantes coincidentes."}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y rounded-xl border bg-background overflow-hidden">
                                {filteredStudents.map((std) => {
                                    const id = std.id || (std as any).studentId || (std as any).publicId
                                    const fullName = std.nombre ? `${std.nombre} ${std.apellido || ""}`.trim() : ((std as any).fullName || "Estudiante")
                                    const code = std.codigo || (std as any).studentCode
                                    const currentRecord = attendanceMap[id] || { studentPublicId: id, statusCode: "PRESENT", remarks: "" }
                                    const isRemarkOpen = expandedRemarks[id]

                                    return (
                                        <div key={id} className="p-3 hover:bg-muted/30 transition-colors space-y-2">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                {/* Info estudiante */}
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="size-7 rounded-full bg-primary/10 text-primary font-semibold text-xs flex items-center justify-center shrink-0">
                                                        {fullName.substring(0, 1).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium text-foreground truncate">
                                                            {fullName}
                                                        </p>
                                                        {code && (
                                                            <p className="text-[10px] text-muted-foreground font-mono">
                                                                {code}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Selector de estados */}
                                                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                                                    {ATTENDANCE_STATUSES.map((status) => {
                                                        const isSelected = currentRecord.statusCode === status.code

                                                        return (
                                                            <button
                                                                key={status.code}
                                                                type="button"
                                                                onClick={() => handleStudentStatusChange(id, status.code)}
                                                                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all border ${
                                                                    isSelected
                                                                        ? `${status.bgLightClass} ${status.textClass} ${status.borderClass} ring-1 ring-primary/20 shadow-xs`
                                                                        : "bg-transparent text-muted-foreground border-transparent hover:bg-muted/60"
                                                                }`}
                                                                title={status.label}
                                                            >
                                                                {status.shortLabel}
                                                                <span className="hidden md:inline ml-1 font-normal text-[11px]">
                                                                    {status.label}
                                                                </span>
                                                            </button>
                                                        )
                                                    })}

                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className={`size-7 rounded-lg text-muted-foreground hover:bg-muted ${
                                                            currentRecord.remarks ? "text-primary" : ""
                                                        }`}
                                                        onClick={() => toggleRemarkExpand(id)}
                                                        title="Agregar observación"
                                                    >
                                                        <MessageSquare className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Campo de observaciones por estudiante */}
                                            {isRemarkOpen && (
                                                <div className="pl-9 pt-1">
                                                    <Input
                                                        placeholder="Observación del estudiante (ej. Llegó 15 min tarde, permiso de enfermería...)"
                                                        value={currentRecord.remarks}
                                                        onChange={(e) => handleStudentRemarksChange(id, e.target.value)}
                                                        className="bg-muted/20"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pie del modal */}
                <DialogFooter className="p-4 border-t bg-muted/20 gap-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={recordAttendanceMutation.isPending}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSave}
                        disabled={recordAttendanceMutation.isPending || students.length === 0}
                        className="gap-1.5"
                    >
                        {recordAttendanceMutation.isPending ? (
                            <RotateCw className="size-3.5 animate-spin" />
                        ) : (
                            <Save className="size-3.5" />
                        )}
                        Guardar Asistencia
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
