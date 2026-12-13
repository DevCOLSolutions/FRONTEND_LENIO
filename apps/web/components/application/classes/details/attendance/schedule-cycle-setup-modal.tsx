"use client"

import { useState, useEffect, useMemo } from "react"
import { Clase, HorarioClase } from "@/types/classes"
import { useClassSchedule, useUpdateClassSchedule } from "@/hooks/classes/use-class-schedule"
import {
    useClassPeriodCycleConfig,
    useUpdateClassPeriodCycleConfig,
} from "@/hooks/classes/use-class-cycle"
import { ClassScheduleSlotInputDto, DAYS_OF_WEEK_MAP, AcademicPeriodOption } from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import {
    CalendarDays,
    Clock,
    Plus,
    Trash2,
    Calendar,
    DoorOpen,
    RotateCw,
    AlertTriangle,
    Sparkles,
    CheckCircle2,
} from "lucide-react"

interface ScheduleCycleSetupModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    clase: Clase
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
}

const DAY_NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const

function mapClaseHorarioToSlots(
    horario?: HorarioClase[],
    defaultRoom?: string | null
): ClassScheduleSlotInputDto[] {
    if (!horario || !Array.isArray(horario) || horario.length === 0) return []

    const dayMap: Record<string, number> = {
        lunes: 1, monday: 1, "día 1": 1, "dia 1": 1, "1": 1,
        martes: 2, tuesday: 2, "día 2": 2, "dia 2": 2, "2": 2,
        miercoles: 3, miércoles: 3, wednesday: 3, "día 3": 3, "dia 3": 3, "3": 3,
        jueves: 4, thursday: 4, "día 4": 4, "dia 4": 4, "4": 4,
        viernes: 5, friday: 5, "día 5": 5, "dia 5": 5, "5": 5,
        sabado: 6, sábado: 6, saturday: 6, "día 6": 6, "dia 6": 6, "6": 6,
        domingo: 7, sunday: 7, "día 7": 7, "dia 7": 7, "7": 7,
    }

    const slots: ClassScheduleSlotInputDto[] = []
    for (const item of horario) {
        const dStr = String(item.dia || "").toLowerCase().trim()
        const dayNumber = dayMap[dStr]
        if (dayNumber && dayNumber >= 1 && dayNumber <= 7) {
            slots.push({
                dayNumber,
                startTime: (item.horaInicio || "07:00").substring(0, 5),
                endTime: (item.horaFin || "08:30").substring(0, 5),
                room: defaultRoom ?? null,
            })
        }
    }

    return slots
}

export default function ScheduleCycleSetupModal({
    open,
    onOpenChange,
    clase,
    periods,
    selectedPeriodId,
    onSelectPeriodId,
}: ScheduleCycleSetupModalProps) {
    const classId = clase.id || clase.nanoId

    const { data: serverSlots } = useClassSchedule(classId)
    const { data: cycleConfig } = useClassPeriodCycleConfig(classId, selectedPeriodId)
    const updateScheduleMutation = useUpdateClassSchedule(classId)
    const updateConfigMutation = useUpdateClassPeriodCycleConfig(classId, selectedPeriodId)

    // Configuración del Ciclo
    const [startDate, setStartDate] = useState("")
    const [initialDayNumber, setInitialDayNumber] = useState(1)

    // Franjas Horarias
    const [slots, setSlots] = useState<ClassScheduleSlotInputDto[]>([])

    // Estado para agregar franja inline en un día
    const [addingDayNumber, setAddingDayNumber] = useState<number | null>(null)
    const [newStartTime, setNewStartTime] = useState("07:00")
    const [newEndTime, setNewEndTime] = useState("08:30")
    const [newRoom, setNewRoom] = useState("")

    const currentPeriod = useMemo(() => {
        return periods.find((p) => p.id === selectedPeriodId) || periods[0]
    }, [periods, selectedPeriodId])

    // Horarios base detectados en la clase
    const detectedBaseSlots = useMemo(() => {
        return mapClaseHorarioToSlots(clase.horario, clase.lugar)
    }, [clase.horario, clase.lugar])

    // Sincronizar al abrir el modal o cambiar de período
    useEffect(() => {
        if (!open) return

        // 1. Configuración de ciclo vinculada a la fecha de inicio del período registrado
        if (cycleConfig?.startDate) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- el formulario se hidrata desde la config del ciclo al abrir el modal
            setStartDate(cycleConfig.startDate.split("T")[0] ?? "")
            setInitialDayNumber(cycleConfig.initialDayNumber || 1)
        } else if (currentPeriod?.startDate) {
            setStartDate(currentPeriod.startDate)
            setInitialDayNumber(1)
        } else {
            setStartDate(new Date().toISOString().split("T")[0] ?? "")
            setInitialDayNumber(1)
        }

        // 2. Franjas horarias
        if (serverSlots && serverSlots.length > 0) {
            setSlots(
                serverSlots.map((s) => ({
                    dayNumber: s.dayNumber,
                    startTime: s.startTime.substring(0, 5),
                    endTime: s.endTime.substring(0, 5),
                    room: s.room ?? null,
                }))
            )
        } else if (detectedBaseSlots.length > 0) {
            // Precargar automáticamente los horarios de la clase si el backend no tiene aún
            setSlots(detectedBaseSlots)
        } else {
            setSlots([])
        }

        setAddingDayNumber(null)
    }, [open, cycleConfig, serverSlots, detectedBaseSlots, currentPeriod])

    // Validar solapamientos
    const dayValidations = useMemo(() => {
        const result: Record<number, { hasInvalidTimes: boolean; hasOverlap: boolean; message?: string }> = {}

        DAY_NUMBERS.forEach((day) => {
            const daySlots = slots.filter((s) => s.dayNumber === day)
            let hasInvalidTimes = false
            let hasOverlap = false
            let message = ""

            for (const s of daySlots) {
                if (s.startTime >= s.endTime) {
                    hasInvalidTimes = true
                    message = `Hora inicio (${s.startTime}) >= fin (${s.endTime}).`
                    break
                }
            }

            if (!hasInvalidTimes && daySlots.length > 1) {
                const sorted = [...daySlots].sort((a, b) => a.startTime.localeCompare(b.startTime))
                for (let i = 0; i < sorted.length - 1; i++) {
                    const current = sorted[i]
                    const next = sorted[i + 1]
                    if (current && next && current.endTime > next.startTime) {
                        hasOverlap = true
                        message = `Solapamiento: ${current.startTime}-${current.endTime} con ${next.startTime}-${next.endTime}.`
                        break
                    }
                }
            }

            result[day] = { hasInvalidTimes, hasOverlap, message }
        })

        return result
    }, [slots])

    const totalErrors = useMemo(() => {
        return Object.values(dayValidations).filter((v) => v.hasInvalidTimes || v.hasOverlap).length
    }, [dayValidations])

    const handleOpenAddSlot = (e: React.MouseEvent, dayNumber: number) => {
        e.preventDefault()
        e.stopPropagation()

        const existing = slots.filter((s) => s.dayNumber === dayNumber)
        if (existing.length > 0) {
            const sorted = [...existing].sort((a, b) => a.endTime.localeCompare(b.endTime))
            const last = sorted[sorted.length - 1]
            if (last && last.endTime) {
                setNewStartTime(last.endTime)
                const parts = last.endTime.split(":")
                const h = Number(parts[0] ?? "7")
                const m = parts[1] ?? "00"
                const nextH = Math.min(23, h + 1)
                setNewEndTime(`${String(nextH).padStart(2, "0")}:${m}`)
            } else {
                setNewStartTime("07:00")
                setNewEndTime("08:30")
            }
        } else {
            setNewStartTime("07:00")
            setNewEndTime("08:30")
        }
        setNewRoom(clase.lugar || "")
        setAddingDayNumber(dayNumber)
    }

    const handleConfirmAddSlot = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (addingDayNumber === null || newStartTime >= newEndTime) return

        setSlots((prev) => [
            ...prev,
            {
                dayNumber: addingDayNumber,
                startTime: newStartTime,
                endTime: newEndTime,
                room: newRoom.trim() ? newRoom.trim() : null,
            },
        ])
        setAddingDayNumber(null)
    }

    const handleCancelAddSlot = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setAddingDayNumber(null)
    }

    const handleRemoveSlot = (e: React.MouseEvent, originalIndex: number) => {
        e.preventDefault()
        e.stopPropagation()
        setSlots((prev) => prev.filter((_, idx) => idx !== originalIndex))
    }

    const handleImportDetectedSlots = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (detectedBaseSlots.length > 0) {
            setSlots(detectedBaseSlots)
        }
    }

    const handleSaveAll = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (!startDate || totalErrors > 0 || slots.length === 0) return

        try {
            // 1. Guardar ciclo
            await updateConfigMutation.mutateAsync({
                startDate,
                initialDayNumber: Number(initialDayNumber),
            })

            // 2. Guardar horarios
            await updateScheduleMutation.mutateAsync(slots)

            onOpenChange(false)
        } catch {
            // El error es notificado vía sileo en los hooks
        }
    }

    const isSaving = updateScheduleMutation.isPending || updateConfigMutation.isPending

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-3xl max-h-[92vh] flex flex-col p-0 overflow-hidden"
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                {/* Header */}
                <DialogHeader className="p-5 pb-4 border-b bg-gradient-to-r from-primary/5 via-primary/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                            <CalendarDays className="size-5 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Configuración de Horario y Ciclo Lectivo
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                                Define la fecha de inicio del ciclo rotativo y asigna las franjas horarias de tu clase para proyectar el calendario.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Contenido scrolleable */}
                <div className="p-5 flex-1 overflow-y-auto space-y-6">
                    {/* SECCIÓN 1: CICLO ROTATIVO DEL PERÍODO */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="flex items-center justify-center size-5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold">
                                1
                            </span>
                            <h4 className="text-sm font-semibold text-foreground">
                                Ciclo Rotativo por Período Académico
                            </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl border bg-muted/20">
                            {/* Período */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Período</label>
                                <Select
                                    value={selectedPeriodId}
                                    onValueChange={(val) => {
                                        onSelectPeriodId(val)
                                        const p = periods.find((item) => item.id === val)
                                        if (p?.startDate) {
                                            setStartDate(p.startDate)
                                        }
                                    }}
                                >
                                    <SelectTrigger className="bg-background">
                                        <SelectValue placeholder="Seleccionar período" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {periods.map((p) => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Fecha de inicio */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Fecha de inicio</label>
                                <Input
                                    type="date"
                                    value={startDate}
                                    min={currentPeriod?.startDate ?? undefined}
                                    max={currentPeriod?.endDate ?? undefined}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="font-mono bg-background"
                                />
                            </div>

                            {/* Día inicial del ciclo */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Día inicial del ciclo</label>
                                <Select
                                    value={String(initialDayNumber)}
                                    onValueChange={(val) => setInitialDayNumber(Number(val))}
                                >
                                    <SelectTrigger className="bg-background">
                                        <SelectValue placeholder="Día inicial" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">Día 1 (Lunes típico)</SelectItem>
                                        <SelectItem value="2">Día 2 (Martes típico)</SelectItem>
                                        <SelectItem value="3">Día 3 (Miércoles típico)</SelectItem>
                                        <SelectItem value="4">Día 4 (Jueves típico)</SelectItem>
                                        <SelectItem value="5">Día 5 (Viernes típico)</SelectItem>
                                        <SelectItem value="6">Día 6 (Sábado)</SelectItem>
                                        <SelectItem value="7">Día 7 (Domingo)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Badge informativo de fechas del período */}
                            {currentPeriod?.startDate && currentPeriod?.endDate && (
                                <div className="sm:col-span-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/5 border border-primary/20 text-xs text-primary">
                                    <Calendar className="size-3.5 shrink-0" />
                                    <span>
                                        Vigencia registrada de la clase: <strong>{currentPeriod.startDate}</strong> al <strong>{currentPeriod.endDate}</strong>
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* SECCIÓN 2: HORARIOS SEMANALES */}
                    <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="flex items-center justify-center size-5 rounded-full bg-primary text-primary-foreground text-[11px] font-bold">
                                    2
                                </span>
                                <h4 className="text-sm font-semibold text-foreground">
                                    Franjas Horarias Semanales (Lunes a Domingo)
                                </h4>
                                <Badge variant="secondary" className="text-xs">
                                    {slots.length} {slots.length === 1 ? "franja" : "franjas"}
                                </Badge>
                            </div>

                            {detectedBaseSlots.length > 0 && slots.length === 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleImportDetectedSlots}
                                    className="h-8 text-xs gap-1.5 text-primary border-primary/30 hover:bg-primary/10 self-start sm:self-auto"
                                >
                                    <Sparkles className="size-3.5" />
                                    Importar horarios base ({detectedBaseSlots.length})
                                </Button>
                            )}
                        </div>

                        {detectedBaseSlots.length > 0 && slots.length > 0 && (
                            <div className="flex items-center justify-between p-2.5 rounded-xl bg-primary/5 border border-primary/20 text-xs">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Sparkles className="size-4 text-primary shrink-0" />
                                    <span>
                                        Se cargaron las franjas horarias base de la clase. Puedes ajustarlas o agregar más franjas.
                                    </span>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleImportDetectedSlots}
                                    className="h-6 text-[11px] text-primary p-1 hover:bg-primary/10"
                                >
                                    Re-importar
                                </Button>
                            </div>
                        )}

                        {/* Grilla compacta de 7 días con adición INLINE (sin modal anidado) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
                            {DAY_NUMBERS.map((dayNum) => {
                                const dayName = DAYS_OF_WEEK_MAP[dayNum]
                                const daySlots = slots
                                    .map((s, idx) => ({ ...s, originalIndex: idx }))
                                    .filter((s) => s.dayNumber === dayNum)
                                    .sort((a, b) => a.startTime.localeCompare(b.startTime))

                                const validation = dayValidations[dayNum] ?? {
                                    hasInvalidTimes: false,
                                    hasOverlap: false,
                                    message: "",
                                }
                                const hasError = validation.hasInvalidTimes || validation.hasOverlap
                                const isAddingThisDay = addingDayNumber === dayNum

                                return (
                                    <div
                                        key={dayNum}
                                        className={`flex flex-col rounded-xl border p-2.5 transition-colors bg-card ${
                                            hasError
                                                ? "border-destructive/60 bg-destructive/5"
                                                : isAddingThisDay
                                                ? "border-primary/60 ring-1 ring-primary/20"
                                                : "border-border hover:border-primary/40"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between pb-1.5 border-b mb-2">
                                            <div>
                                                <p className="text-xs font-semibold text-foreground">{dayName}</p>
                                                <p className="text-[10px] text-muted-foreground">Día {dayNum}</p>
                                            </div>
                                            {!isAddingThisDay && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-6 rounded-md text-primary hover:bg-primary/10"
                                                    onClick={(e) => handleOpenAddSlot(e, dayNum)}
                                                    title={`Agregar franja al ${dayName}`}
                                                >
                                                    <Plus className="size-3.5" />
                                                </Button>
                                            )}
                                        </div>

                                        <div className="flex-1 space-y-1.5 min-h-[90px]">
                                            {/* Formulario INLINE para agregar franja */}
                                            {isAddingThisDay ? (
                                                <div className="p-2 rounded-lg border bg-muted/40 space-y-2 text-xs">
                                                    <div className="grid grid-cols-2 gap-1.5">
                                                        <div>
                                                            <label className="text-[10px] text-muted-foreground font-medium">Inicio</label>
                                                            <Input
                                                                type="time"
                                                                value={newStartTime}
                                                                onChange={(e) => setNewStartTime(e.target.value)}
                                                                className="font-mono bg-background"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-[10px] text-muted-foreground font-medium">Fin</label>
                                                            <Input
                                                                type="time"
                                                                value={newEndTime}
                                                                onChange={(e) => setNewEndTime(e.target.value)}
                                                                className="font-mono bg-background"
                                                            />
                                                        </div>
                                                    </div>

                                                    {newStartTime >= newEndTime && (
                                                        <p className="text-[10px] text-destructive leading-tight">
                                                            Inicio debe ser anterior a fin.
                                                        </p>
                                                    )}

                                                    <div>
                                                        <label className="text-[10px] text-muted-foreground font-medium">Aula</label>
                                                        <Input
                                                            placeholder="Ej. Aula 204"
                                                            value={newRoom}
                                                            onChange={(e) => setNewRoom(e.target.value)}
                                                            className="bg-background"
                                                        />
                                                    </div>

                                                    <div className="flex items-center justify-end gap-1 pt-1">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-6 text-[10px] px-2 text-muted-foreground hover:bg-background"
                                                            onClick={handleCancelAddSlot}
                                                        >
                                                            Cancelar
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            className="h-6 text-[10px] px-2 gap-1"
                                                            onClick={handleConfirmAddSlot}
                                                            disabled={newStartTime >= newEndTime}
                                                        >
                                                            <Plus className="size-3" />
                                                            Añadir
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : daySlots.length === 0 ? (
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleOpenAddSlot(e, dayNum)}
                                                    className="w-full h-full min-h-[70px] border border-dashed rounded-lg flex flex-col items-center justify-center p-2 text-muted-foreground/50 hover:text-primary hover:border-primary/40 transition-colors"
                                                >
                                                    <Plus className="size-4 mb-0.5" />
                                                    <span className="text-[10px]">Añadir franja</span>
                                                </button>
                                            ) : null}

                                            {/* Listado de franjas existentes */}
                                            {daySlots.map((slot) => (
                                                <div
                                                    key={slot.originalIndex}
                                                    className="group flex items-start justify-between p-1.5 rounded-lg border bg-background text-xs shadow-2xs"
                                                >
                                                    <div className="min-w-0 pr-1">
                                                        <div className="flex items-center gap-1 font-mono text-[11px] font-medium text-foreground">
                                                            <Clock className="size-2.5 text-primary shrink-0" />
                                                            <span>{slot.startTime}-{slot.endTime}</span>
                                                        </div>
                                                        {slot.room && (
                                                            <p className="text-[10px] text-muted-foreground truncate flex items-center gap-0.5">
                                                                <DoorOpen className="size-2.5 shrink-0" />
                                                                <span>{slot.room}</span>
                                                            </p>
                                                        )}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleRemoveSlot(e, slot.originalIndex)}
                                                        className="text-muted-foreground/60 hover:text-destructive p-0.5 rounded transition-colors"
                                                        title="Eliminar franja"
                                                    >
                                                        <Trash2 className="size-3" />
                                                    </button>
                                                </div>
                                            ))}

                                            {hasError && (
                                                <p className="text-[10px] text-destructive leading-tight flex items-start gap-0.5 pt-1">
                                                    <AlertTriangle className="size-3 shrink-0 mt-0.5" />
                                                    <span>{validation.message}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <DialogFooter className="p-4 border-t bg-muted/20 gap-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            onOpenChange(false)
                        }}
                        disabled={isSaving}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSaveAll}
                        disabled={!startDate || totalErrors > 0 || slots.length === 0 || isSaving}
                        className="gap-1.5"
                    >
                        {isSaving ? (
                            <RotateCw className="size-3.5 animate-spin" />
                        ) : (
                            <CheckCircle2 className="size-3.5" />
                        )}
                        Guardar y Proyectar Calendario
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
