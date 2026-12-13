"use client"

import { useState, useEffect, useMemo } from "react"
import { useClassSchedule, useUpdateClassSchedule } from "@/hooks/classes/use-class-schedule"
import { ClassScheduleSlotInputDto, DAYS_OF_WEEK_MAP } from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Clock,
    Plus,
    Trash2,
    Save,
    AlertTriangle,
    RotateCcw,
    Calendar,
    DoorOpen,
} from "lucide-react"

interface ScheduleSlotsTabProps {
    classId: string
}

const DAY_NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const

interface SlotValidation {
    hasInvalidTimes: boolean
    hasOverlap: boolean
    message?: string
}

export default function ScheduleSlotsTab({ classId }: ScheduleSlotsTabProps) {
    const { data: serverSlots, isLoading } = useClassSchedule(classId)
    const updateScheduleMutation = useUpdateClassSchedule(classId)

    const [slots, setSlots] = useState<ClassScheduleSlotInputDto[]>([])

    // Estado para adición INLINE por día
    const [addingDayNumber, setAddingDayNumber] = useState<number | null>(null)
    const [newStartTime, setNewStartTime] = useState("07:00")
    const [newEndTime, setNewEndTime] = useState("08:30")
    const [newRoom, setNewRoom] = useState("")

    // Sincronizar slots del servidor con estado local
    useEffect(() => {
        if (serverSlots) {
            const formatted = serverSlots.map((s) => ({
                dayNumber: s.dayNumber,
                startTime: s.startTime.substring(0, 5),
                endTime: s.endTime.substring(0, 5),
                room: s.room ?? null,
            }))
            // eslint-disable-next-line react-hooks/set-state-in-effect -- el formulario de franjas se hidrata desde los slots del servidor
            setSlots(formatted)
        }
    }, [serverSlots])

    // Validar solapamientos por día
    const dayValidations = useMemo(() => {
        const result: Record<number, SlotValidation> = {}

        DAY_NUMBERS.forEach((day) => {
            const daySlots = slots.filter((s) => s.dayNumber === day)
            let hasInvalidTimes = false
            let hasOverlap = false
            let message = ""

            // Comprobar inicio < fin
            for (const s of daySlots) {
                if (s.startTime >= s.endTime) {
                    hasInvalidTimes = true
                    message = `Hora de inicio (${s.startTime}) debe ser anterior a fin (${s.endTime}).`
                    break
                }
            }

            // Comprobar solapamiento
            if (!hasInvalidTimes && daySlots.length > 1) {
                const sorted = [...daySlots].sort((a, b) => a.startTime.localeCompare(b.startTime))
                for (let i = 0; i < sorted.length - 1; i++) {
                    const current = sorted[i]
                    const next = sorted[i + 1]
                    if (current && next && current.endTime > next.startTime) {
                        hasOverlap = true
                        message = `Conflicto: ${current.startTime}-${current.endTime} se solapa con ${next.startTime}-${next.endTime}.`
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

    const handleOpenAdd = (e: React.MouseEvent, dayNumber: number) => {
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
        setNewRoom("")
        setAddingDayNumber(dayNumber)
    }

    const handleConfirmAddSlot = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (addingDayNumber === null || newStartTime >= newEndTime) {
            return
        }

        const newSlot: ClassScheduleSlotInputDto = {
            dayNumber: addingDayNumber,
            startTime: newStartTime,
            endTime: newEndTime,
            room: newRoom.trim() ? newRoom.trim() : null,
        }

        setSlots((prev) => [...prev, newSlot])
        setAddingDayNumber(null)
    }

    const handleCancelAdd = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setAddingDayNumber(null)
    }

    const handleRemoveSlot = (e: React.MouseEvent, indexToRemove: number) => {
        e.preventDefault()
        e.stopPropagation()
        setSlots((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    }

    const handleReset = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (serverSlots) {
            setSlots(
                serverSlots.map((s) => ({
                    dayNumber: s.dayNumber,
                    startTime: s.startTime.substring(0, 5),
                    endTime: s.endTime.substring(0, 5),
                    room: s.room ?? null,
                }))
            )
        }
        setAddingDayNumber(null)
    }

    const handleSave = (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (totalErrors > 0) return
        updateScheduleMutation.mutate(slots)
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Header de la pestaña */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Clock className="size-5 text-primary" />
                        <h3 className="font-semibold text-base text-foreground">Horario Semanal de la Clase</h3>
                        <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                            {slots.length} {slots.length === 1 ? "franja" : "franjas"}
                        </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground max-w-2xl">
                        Define los bloques de clase para cada día de la semana (Lunes a Domingo). Estas franjas se asociarán dinámicamente al ciclo rotativo lectivo.
                    </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                        disabled={updateScheduleMutation.isPending}
                        className="gap-1.5 text-xs h-9"
                    >
                        <RotateCcw className="size-3.5" />
                        Restablecer
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleSave}
                        disabled={totalErrors > 0 || updateScheduleMutation.isPending}
                        className="gap-1.5 text-xs h-9"
                    >
                        {updateScheduleMutation.isPending ? (
                            <Clock className="size-3.5 animate-spin" />
                        ) : (
                            <Save className="size-3.5" />
                        )}
                        Guardar Horario
                    </Button>
                </div>
            </div>

            {totalErrors > 0 && (
                <div className="flex items-center gap-2 p-3 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl">
                    <AlertTriangle className="size-4 shrink-0" />
                    <span>Hay errores o solapamientos en las horas asignadas. Corrige las franjas marcadas en rojo para poder guardar.</span>
                </div>
            )}

            {/* Grilla Semanal de 7 Días */}
            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
                    {DAY_NUMBERS.map((d) => (
                        <Skeleton key={d} className="h-64 rounded-2xl" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
                    {DAY_NUMBERS.map((dayNumber) => {
                        const dayName = DAYS_OF_WEEK_MAP[dayNumber]
                        const daySlots = slots
                            .map((s, originalIndex) => ({ ...s, originalIndex }))
                            .filter((s) => s.dayNumber === dayNumber)
                            .sort((a, b) => a.startTime.localeCompare(b.startTime))

                        const validation = dayValidations[dayNumber] ?? {
                            hasInvalidTimes: false,
                            hasOverlap: false,
                            message: "",
                        }
                        const hasError = validation.hasInvalidTimes || validation.hasOverlap
                        const isAddingThisDay = addingDayNumber === dayNumber

                        return (
                            <div
                                key={dayNumber}
                                className={`flex flex-col rounded-2xl border transition-all duration-200 bg-card overflow-hidden ${
                                    hasError
                                        ? "border-destructive/60 bg-destructive/5 shadow-sm shadow-destructive/10"
                                        : isAddingThisDay
                                        ? "border-primary/60 ring-1 ring-primary/20"
                                        : "border-border hover:border-primary/40"
                                }`}
                            >
                                {/* Cabecera del día */}
                                <div className="p-3.5 border-b bg-muted/40 flex items-center justify-between">
                                    <div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-semibold text-sm text-foreground">{dayName}</span>
                                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                                Día {dayNumber}
                                            </Badge>
                                        </div>
                                        <span className="text-[11px] text-muted-foreground">
                                            {daySlots.length} {daySlots.length === 1 ? "sesión" : "sesiones"}
                                        </span>
                                    </div>
                                    {!isAddingThisDay && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="size-7 rounded-lg text-primary hover:bg-primary/10"
                                            onClick={(e) => handleOpenAdd(e, dayNumber)}
                                            title={`Agregar franja al ${dayName}`}
                                        >
                                            <Plus className="size-4" />
                                        </Button>
                                    )}
                                </div>

                                {/* Contenido / Lista de franjas */}
                                <div className="p-3 flex-1 flex flex-col gap-2 min-h-[160px]">
                                    {/* Formulario INLINE para agregar franja */}
                                    {isAddingThisDay ? (
                                        <div className="p-2.5 rounded-xl border bg-muted/40 space-y-2 text-xs">
                                            <div className="grid grid-cols-2 gap-2">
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

                                            <div className="flex items-center justify-end gap-1.5 pt-1">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 text-xs px-2.5"
                                                    onClick={handleCancelAdd}
                                                >
                                                    Cancelar
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="h-7 text-xs px-2.5 gap-1"
                                                    onClick={handleConfirmAddSlot}
                                                    disabled={newStartTime >= newEndTime}
                                                >
                                                    <Plus className="size-3.5" />
                                                    Añadir
                                                </Button>
                                            </div>
                                        </div>
                                    ) : daySlots.length === 0 ? (
                                        <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed rounded-xl text-muted-foreground/60">
                                            <Calendar className="size-6 mb-1 opacity-40" />
                                            <p className="text-xs">Sin franjas</p>
                                            <Button
                                                type="button"
                                                variant="link"
                                                size="sm"
                                                className="text-xs text-primary p-0 h-auto mt-1"
                                                onClick={(e) => handleOpenAdd(e, dayNumber)}
                                            >
                                                + Añadir
                                            </Button>
                                        </div>
                                    ) : null}

                                    {daySlots.map((slot) => (
                                        <div
                                            key={slot.originalIndex}
                                            className="group relative flex items-start justify-between p-2.5 rounded-xl border bg-background hover:bg-muted/30 transition-colors shadow-2xs"
                                        >
                                            <div className="flex flex-col gap-0.5 pr-2 min-w-0">
                                                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground font-mono">
                                                    <Clock className="size-3.5 text-primary shrink-0" />
                                                    <span>{slot.startTime} — {slot.endTime}</span>
                                                </div>
                                                {slot.room ? (
                                                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground truncate">
                                                        <DoorOpen className="size-3 shrink-0" />
                                                        <span className="truncate">{slot.room}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] text-muted-foreground/60 italic">
                                                        Sin aula
                                                    </span>
                                                )}
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="size-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md shrink-0 opacity-80 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => handleRemoveSlot(e, slot.originalIndex)}
                                                title="Eliminar franja"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </div>
                                    ))}

                                    {/* Mensaje de error / solapamiento */}
                                    {hasError && (
                                        <div className="mt-auto p-2 text-[11px] text-destructive bg-destructive/10 rounded-lg flex items-start gap-1">
                                            <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                                            <span>{validation.message}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
