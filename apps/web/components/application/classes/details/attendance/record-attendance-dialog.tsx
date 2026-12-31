"use client"

import { useState, useEffect, useMemo } from "react"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useRecordClassAttendance } from "@/hooks/classes/use-class-attendance"
import { STANDARD_ATTENDANCE_MARKS } from "@/lib/attendance-status-style"
import { formatDate } from "@/lib/dateFormat"
import {
    ClassScheduleSlotResponse,
    ClassAttendanceSessionResponse,
    ATTENDANCE_STATUSES,
    RecordClassAttendanceRequest,
    scheduleDayLabel,
    ScheduleMode,
} from "@/types/schedule-cycles"
import { useIsConsultingClass } from "@/store/class-store"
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
import { Clock, DoorOpen, Save, RotateCw, MessageSquare, CheckCheck, X, Search, AlertCircle } from "lucide-react"

export interface RecordAttendanceModalData {
    date: string // "YYYY-MM-DD"
    dayOfWeek?: number
    cycleDayNumber?: number | null
    scheduleMode?: ScheduleMode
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
    const isConsulting = useIsConsultingClass()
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
                className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="border-b border-border p-6 pb-4">
                    <DialogTitle className="flex flex-wrap items-center gap-2">
                        <span>{isConsulting ? "Asistencia" : "Tomar asistencia"}</span>
                        {modalData.cycleDayNumber && (
                            <Badge variant="secondary">{scheduleDayLabel(modalData.scheduleMode, modalData.cycleDayNumber)}</Badge>
                        )}
                        {modalData.academicPeriodName && <Badge variant="outline">{modalData.academicPeriodName}</Badge>}
                    </DialogTitle>
                    <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span>{formatDate(modalData.date)}</span>
                        {startTimeFmt && endTimeFmt && (
                            <span className="flex items-center gap-1">
                                <Clock className="size-3.5" />
                                {startTimeFmt} – {endTimeFmt}
                            </span>
                        )}
                        {modalData.slot?.room && (
                            <span className="flex max-w-48 items-center gap-1 truncate">
                                <DoorOpen className="size-3.5" />
                                {modalData.slot.room}
                            </span>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                    {/* Convenciones con su conteo en vivo */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                        <span className="text-muted-foreground">Total: {stats.total}</span>
                        {ATTENDANCE_STATUSES.map((status) => {
                            const count =
                                status.code === "PRESENT"
                                    ? stats.present
                                    : status.code === "LATE"
                                      ? stats.late
                                      : status.code === "ABSENT"
                                        ? stats.absent
                                        : stats.excused
                            const mark = STANDARD_ATTENDANCE_MARKS[status.code]
                            const Icon = mark?.icon
                            return (
                                <span key={status.code} className="flex items-center gap-1.5 text-foreground">
                                    {Icon && (
                                        <span className={`inline-flex size-5 items-center justify-center rounded-full border ${mark?.className}`}>
                                            <Icon className="size-3" />
                                        </span>
                                    )}
                                    {status.label}: {count}
                                </span>
                            )
                        })}
                    </div>

                    {/* Atajos rápidos */}
                    {!isConsulting && <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-muted-foreground">Atajos:</span>
                        <Button type="button" variant="outline" size="sm" onClick={() => handleSetAllStatus("PRESENT")}>
                            <CheckCheck className="size-4" />
                            Todos presentes
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => handleSetAllStatus("ABSENT")}>
                            <X className="size-4" />
                            Todos ausentes
                        </Button>
                    </div>}

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Buscar estudiante por nombre o código"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    {isLoadingStudents ? (
                        <div className="space-y-2">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="h-14 rounded-lg" />
                            ))}
                        </div>
                    ) : filteredStudents.length === 0 ? (
                        <div className="space-y-2 rounded-lg border border-dashed border-border p-8 text-center">
                            <AlertCircle className="mx-auto size-6 text-muted-foreground" />
                            <p className="text-sm text-muted-foreground">
                                {students.length === 0
                                    ? "No hay estudiantes matriculados en esta clase."
                                    : "No se encontraron estudiantes con esa búsqueda."}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-lg border border-border">
                            {/* Encabezado: las convenciones como columnas */}
                            <div className="grid grid-cols-[minmax(0,1fr)_repeat(4,2rem)_2rem] items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
                                <span className="text-xs font-medium text-muted-foreground">Estudiante</span>
                                {ATTENDANCE_STATUSES.map((status) => {
                                    const mark = STANDARD_ATTENDANCE_MARKS[status.code]
                                    const Icon = mark?.icon
                                    return (
                                        <span
                                            key={status.code}
                                            title={status.label}
                                            className={`mx-auto inline-flex size-6 items-center justify-center rounded-full border ${mark?.className}`}
                                        >
                                            {Icon && <Icon className="size-3.5" />}
                                        </span>
                                    )
                                })}
                                <span />
                            </div>
                            <fieldset disabled={isConsulting} className="divide-y divide-border">
                                {filteredStudents.map((std) => {
                                    const id = std.id || (std as any).studentId || (std as any).publicId
                                    const fullName = std.nombre
                                        ? `${std.nombre} ${std.apellido || ""}`.trim()
                                        : (std as any).fullName || "Estudiante"
                                    // En consulta, a quien no tiene registro no lo damos por presente
                                    const currentRecord = attendanceMap[id] || { studentPublicId: id, statusCode: isConsulting ? "" : "PRESENT", remarks: "" }
                                    const isRemarkOpen = expandedRemarks[id]

                                    return (
                                        <div key={id} className="space-y-2 px-3 py-2">
                                            <div className="grid grid-cols-[minmax(0,1fr)_repeat(4,2rem)_2rem] items-center gap-2">
                                                <p className="truncate text-sm text-foreground" title={fullName}>
                                                    {fullName}
                                                </p>
                                                {ATTENDANCE_STATUSES.map((status) => {
                                                    const isSelected = currentRecord.statusCode === status.code
                                                    const mark = STANDARD_ATTENDANCE_MARKS[status.code]
                                                    const Icon = mark?.icon
                                                    return (
                                                        <button
                                                            key={status.code}
                                                            type="button"
                                                            role="radio"
                                                            aria-checked={isSelected}
                                                            aria-label={status.label}
                                                            title={status.label}
                                                            onClick={() => handleStudentStatusChange(id, status.code)}
                                                            className={`mx-auto inline-flex size-7 items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                                                isSelected ? mark?.className : "border-border text-transparent hover:bg-muted"
                                                            }`}
                                                        >
                                                            {Icon && <Icon className="size-4" />}
                                                        </button>
                                                    )
                                                })}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className={currentRecord.remarks ? "text-primary" : "text-muted-foreground"}
                                                    onClick={() => toggleRemarkExpand(id)}
                                                    title="Agregar observación"
                                                    aria-label="Agregar observación"
                                                >
                                                    <MessageSquare className="size-4" />
                                                </Button>
                                            </div>

                                            {isRemarkOpen && (
                                                <Input
                                                    placeholder="Observación (ej. llegó 15 minutos tarde, permiso de enfermería)"
                                                    value={currentRecord.remarks}
                                                    onChange={(e) => handleStudentRemarksChange(id, e.target.value)}
                                                />
                                            )}
                                        </div>
                                    )
                                })}
                            </fieldset>
                        </div>
                    )}
                </div>

                <DialogFooter className="mx-0 mb-0 gap-2 border-t border-border px-6 py-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={recordAttendanceMutation.isPending}
                    >
                        {isConsulting ? "Cerrar" : "Cancelar"}
                    </Button>
                    {!isConsulting && <Button
                        type="button"
                        onClick={handleSave}
                        disabled={recordAttendanceMutation.isPending || students.length === 0}
                    >
                        {recordAttendanceMutation.isPending ? <RotateCw className="size-4 animate-spin" /> : <Save className="size-4" />}
                        Guardar asistencia
                    </Button>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
