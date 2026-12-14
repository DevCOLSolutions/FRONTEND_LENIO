"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Clase, HorarioClase } from "@/types/classes"
import {
    useClassSchedule,
    useUpdateClassSchedule,
    useApplyWeeklyScheduleToPeriods,
} from "@/hooks/classes/use-class-schedule"
import {
    useClassPeriodCycleConfig,
    useUpdateClassPeriodCycleConfig,
} from "@/hooks/classes/use-class-cycle"
import { useWorkspaceScheduleSettings } from "@/hooks/workspace/use-workspace-schedule-settings"
import {
    ClassScheduleSlotInputDto,
    AcademicPeriodOption,
    ScheduleMode,
    CYCLE_LENGTH_LIMITS,
    WEEKEND_START_DAY,
    scheduleDayLabel,
    scheduleDayNumbers,
} from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { TimePicker } from "@/components/ui/time-picker"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Checkbox } from "@workspace/ui/components/checkbox"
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
import { Plus, Trash2, Sparkles, AlertTriangle } from "lucide-react"

interface ScheduleCycleSetupModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    clase: Clase
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
}

/** Traduce el nombre del día que trae el horario base de la clase ("lunes", "día 2"...) a su número. */
const DAY_NAME_TO_NUMBER: Record<string, number> = {
    lunes: 1, monday: 1, "día 1": 1, "dia 1": 1, "1": 1,
    martes: 2, tuesday: 2, "día 2": 2, "dia 2": 2, "2": 2,
    miercoles: 3, miércoles: 3, wednesday: 3, "día 3": 3, "dia 3": 3, "3": 3,
    jueves: 4, thursday: 4, "día 4": 4, "dia 4": 4, "4": 4,
    viernes: 5, friday: 5, "día 5": 5, "dia 5": 5, "5": 5,
    sabado: 6, sábado: 6, saturday: 6, "día 6": 6, "dia 6": 6, "6": 6,
    domingo: 7, sunday: 7, "día 7": 7, "dia 7": 7, "7": 7,
}

function mapClaseHorarioToSlots(
    horario?: HorarioClase[],
    defaultRoom?: string | null
): ClassScheduleSlotInputDto[] {
    if (!horario || !Array.isArray(horario) || horario.length === 0) return []

    const slots: ClassScheduleSlotInputDto[] = []
    for (const item of horario) {
        const dayNumber = DAY_NAME_TO_NUMBER[String(item.dia || "").toLowerCase().trim()]
        if (dayNumber && item.horaInicio && item.horaFin) {
            slots.push({
                dayNumber,
                startTime: item.horaInicio.substring(0, 5),
                endTime: item.horaFin.substring(0, 5),
                room: defaultRoom ?? null,
            })
        }
    }
    return slots
}

interface NewSlotDraft {
    dayNumber: number
    startTime: string
    endTime: string
    room: string
}

/** Opción del selector "Copiar horario de" para dejar el horario vacío. */
const EMPTY_SCHEDULE = "none"

const MODE_OPTIONS: { value: ScheduleMode; label: string }[] = [
    { value: "Weekly", label: "Semanal (lunes a viernes)" },
    { value: "Rotating", label: "Por días (Día 1, Día 2…)" },
]

/** Definición del tipo de horario seleccionado. */
function ModeDefinition({ mode }: { mode: ScheduleMode }) {
    return mode === "Weekly" ? (
        <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Semanal</h4>
            <p className="text-xs text-muted-foreground">
                Tus clases se repiten igual todas las semanas, según el día de la semana. Si das clase los lunes, es
                todos los lunes.
            </p>
            <p className="text-xs text-muted-foreground">
                Cuando hay un festivo o un día sin clase, solo se cancela esa fecha. Las demás semanas no cambian.
            </p>
            <p className="text-xs text-muted-foreground">Es el más común en colegios con horario fijo.</p>
        </div>
    ) : (
        <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Por días</h4>
            <p className="text-xs text-muted-foreground">
                El horario se organiza en Día 1, Día 2, Día 3… sin depender del día de la semana. Cada día con clase
                avanza al siguiente día del ciclo.
            </p>
            <p className="text-xs text-muted-foreground">
                Si hay un festivo, el ciclo se corre: ese día no cuenta y ningún grupo pierde su turno.
            </p>
            <p className="text-xs text-muted-foreground">Tú defines cuántos días tiene el ciclo y en qué fecha empieza.</p>
        </div>
    )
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

    const slotsQuery = useClassSchedule(classId, selectedPeriodId)
    const configQuery = useClassPeriodCycleConfig(classId, selectedPeriodId)
    const serverSlots = slotsQuery.data
    const cycleConfig = configQuery.data
    const { data: workspaceDefaults } = useWorkspaceScheduleSettings()
    const updateScheduleMutation = useUpdateClassSchedule(classId, selectedPeriodId)
    const updateConfigMutation = useUpdateClassPeriodCycleConfig(classId, selectedPeriodId, { silent: true })

    const [mode, setMode] = useState<ScheduleMode>("Weekly")
    const [cycleLength, setCycleLength] = useState<number>(CYCLE_LENGTH_LIMITS.min)
    const [startDate, setStartDate] = useState("")
    const [initialDayNumber, setInitialDayNumber] = useState(1)
    const [slots, setSlots] = useState<ClassScheduleSlotInputDto[]>([])
    const [showWeekend, setShowWeekend] = useState(false)
    const [draft, setDraft] = useState<NewSlotDraft | null>(null)
    const [copyFromId, setCopyFromId] = useState("")
    const [applyToAll, setApplyToAll] = useState(false)
    const applyToPeriods = useApplyWeeklyScheduleToPeriods(classId)

    // Horario del periodo elegido en "Copiar horario de": se carga al formulario y se guarda con "Guardar horario"
    const sourcePeriodId = copyFromId && copyFromId !== EMPTY_SCHEDULE ? copyFromId : undefined
    const sourceSlotsQuery = useClassSchedule(classId, sourcePeriodId)
    const sourceConfigQuery = useClassPeriodCycleConfig(classId, sourcePeriodId)
    const appliedCopyRef = useRef("")

    const currentPeriod = useMemo(
        () => periods.find((p) => p.id === selectedPeriodId) ?? periods[0],
        [periods, selectedPeriodId]
    )
    const otherPeriods = useMemo(() => periods.filter((p) => p.id !== currentPeriod?.id), [periods, currentPeriod])
    const detectedBaseSlots = useMemo(() => mapClaseHorarioToSlots(clase.horario, clase.lugar), [clase.horario, clase.lugar])

    // Hidratar el formulario una vez por apertura y periodo, cuando ya llegaron los datos del servidor
    const hydratedForRef = useRef<string | null>(null)
    const dataReady = slotsQuery.isFetched && configQuery.isFetched
    useEffect(() => {
        if (!open) {
            hydratedForRef.current = null
            return
        }
        if (!dataReady || hydratedForRef.current === selectedPeriodId) return
        hydratedForRef.current = selectedPeriodId

        const initialSlots: ClassScheduleSlotInputDto[] =
            serverSlots && serverSlots.length > 0
                ? serverSlots.map((s) => ({
                      dayNumber: s.dayNumber,
                      startTime: s.startTime.substring(0, 5),
                      endTime: s.endTime.substring(0, 5),
                      room: s.room ?? null,
                  }))
                : detectedBaseSlots

        /* eslint-disable react-hooks/set-state-in-effect -- el formulario se hidrata desde la configuración del periodo */
        setMode(cycleConfig?.scheduleMode ?? workspaceDefaults?.defaultScheduleMode ?? "Weekly")
        setCycleLength(cycleConfig?.cycleLength ?? workspaceDefaults?.defaultCycleLength ?? CYCLE_LENGTH_LIMITS.min)
        setStartDate(cycleConfig?.startDate?.split("T")[0] ?? currentPeriod?.startDate ?? "")
        setInitialDayNumber(cycleConfig?.initialDayNumber ?? 1)
        setSlots(initialSlots)
        setShowWeekend(initialSlots.some((s) => s.dayNumber >= WEEKEND_START_DAY))
        setDraft(null)
        setCopyFromId("")
        setApplyToAll(false)
        /* eslint-enable react-hooks/set-state-in-effect */
        appliedCopyRef.current = ""
    }, [open, dataReady, selectedPeriodId, cycleConfig, serverSlots, workspaceDefaults, detectedBaseSlots, currentPeriod])

    // Aplicar al formulario el horario del periodo elegido para copiar
    useEffect(() => {
        if (!sourcePeriodId || appliedCopyRef.current === sourcePeriodId) return
        if (!sourceSlotsQuery.isFetched || !sourceConfigQuery.isFetched) return
        appliedCopyRef.current = sourcePeriodId

        const copied = (sourceSlotsQuery.data ?? []).map((s) => ({
            dayNumber: s.dayNumber,
            startTime: s.startTime.substring(0, 5),
            endTime: s.endTime.substring(0, 5),
            room: s.room ?? null,
        }))
        /* eslint-disable react-hooks/set-state-in-effect -- se copia el horario del periodo elegido al formulario */
        setSlots(copied)
        setShowWeekend(copied.some((s) => s.dayNumber >= WEEKEND_START_DAY))
        if (sourceConfigQuery.data) {
            setMode(sourceConfigQuery.data.scheduleMode)
            setCycleLength(sourceConfigQuery.data.cycleLength)
        }
        setDraft(null)
        /* eslint-enable react-hooks/set-state-in-effect */
    }, [sourcePeriodId, sourceSlotsQuery.isFetched, sourceSlotsQuery.data, sourceConfigQuery.isFetched, sourceConfigQuery.data])

    const handleCopyFromChange = (value: string) => {
        setCopyFromId(value)
        appliedCopyRef.current = ""
        if (value === EMPTY_SCHEDULE) {
            setSlots([])
            setShowWeekend(false)
            setDraft(null)
        }
    }

    const dayNumbers = useMemo(() => scheduleDayNumbers(mode, cycleLength), [mode, cycleLength])
    const maxDay = dayNumbers.length
    const weekendHasSlots = slots.some((s) => s.dayNumber >= WEEKEND_START_DAY)
    const visibleDays = mode === "Weekly" && !showWeekend ? dayNumbers.filter((n) => n < WEEKEND_START_DAY) : dayNumbers
    const outOfRangeCount = slots.filter((s) => s.dayNumber > maxDay).length

    // Errores por día: hora de inicio posterior al fin o franjas que se cruzan
    const dayErrors = useMemo(() => {
        const errors: Record<number, string> = {}
        for (const day of dayNumbers) {
            const daySlots = slots.filter((s) => s.dayNumber === day).sort((a, b) => a.startTime.localeCompare(b.startTime))
            if (daySlots.some((s) => s.startTime >= s.endTime)) {
                errors[day] = "La hora de inicio debe ser anterior a la de fin."
                continue
            }
            for (let i = 0; i < daySlots.length - 1; i++) {
                const current = daySlots[i]
                const next = daySlots[i + 1]
                if (current && next && current.endTime > next.startTime) {
                    errors[day] = "Hay franjas que se cruzan."
                    break
                }
            }
        }
        return errors
    }, [slots, dayNumbers])

    const rotatingStartMissing = mode === "Rotating" && !startDate
    const hasErrors = Object.keys(dayErrors).length > 0 || outOfRangeCount > 0 || rotatingStartMissing
    const isSaving = updateScheduleMutation.isPending || updateConfigMutation.isPending || applyToPeriods.isPending

    const handleOpenDraft = (dayNumber: number) => {
        const last = slots
            .filter((s) => s.dayNumber === dayNumber)
            .sort((a, b) => a.endTime.localeCompare(b.endTime))
            .at(-1)
        setDraft({ dayNumber, startTime: last?.endTime ?? "", endTime: "", room: clase.lugar ?? "" })
    }

    const draftIsValid = Boolean(draft && draft.startTime && draft.endTime && draft.startTime < draft.endTime)

    const handleConfirmDraft = () => {
        if (!draft || !draftIsValid) return
        setSlots((prev) => [
            ...prev,
            {
                dayNumber: draft.dayNumber,
                startTime: draft.startTime,
                endTime: draft.endTime,
                room: draft.room.trim() || null,
            },
        ])
        setDraft(null)
    }

    const handleSave = async () => {
        if (hasErrors || slots.length === 0) return
        try {
            await updateConfigMutation.mutateAsync(
                mode === "Rotating"
                    ? { scheduleMode: mode, cycleLength, startDate, initialDayNumber, replacementSlots: slots }
                    : { scheduleMode: mode, replacementSlots: slots }
            )
            await updateScheduleMutation.mutateAsync(slots)
            if (applyToAll && mode === "Weekly" && otherPeriods.length > 0) {
                await applyToPeriods.mutateAsync({ periods: otherPeriods, slots })
            }
            onOpenChange(false)
        } catch {
            // Los errores se muestran con sileo desde los hooks
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[680px] max-h-[92vh] flex-col gap-4 overflow-hidden sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Horario de la clase</DialogTitle>
                    <DialogDescription>Selecciona tu tipo de horario.</DialogDescription>
                </DialogHeader>

                <div className="flex min-h-0 flex-1 gap-6">
                    <div className="min-w-0 flex-1 space-y-6 overflow-y-auto pr-1">
                        {/* Periodo y copia desde otro periodo */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Periodo</Label>
                                <Select value={currentPeriod?.id ?? ""} onValueChange={onSelectPeriodId}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Seleccionar periodo" />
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

                            <div className="space-y-2">
                                <Label>Copiar horario de</Label>
                                <Select value={copyFromId} onValueChange={handleCopyFromChange}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Elegir periodo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={EMPTY_SCHEDULE}>Ninguno (horario vacío)</SelectItem>
                                        {otherPeriods.map((p) => (
                                            <SelectItem key={p.id} value={p.id}>
                                                {p.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Tipo de horario */}
                        <div className="space-y-3">
                            <Label>Tipo de horario</Label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {MODE_OPTIONS.map((option) => {
                                    const selected = mode === option.value
                                    return (
                                        <Label
                                            key={option.value}
                                            htmlFor={`schedule-mode-${option.value}`}
                                            className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-medium ${
                                                selected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"
                                            }`}
                                        >
                                            <Checkbox
                                                id={`schedule-mode-${option.value}`}
                                                checked={selected}
                                                onCheckedChange={() => setMode(option.value)}
                                            />
                                            {option.label}
                                        </Label>
                                    )
                                })}
                            </div>

                            {/* Definición en línea para pantallas sin barra lateral */}
                            <div className="rounded-lg border border-border bg-muted/30 p-3 lg:hidden">
                                <ModeDefinition mode={mode} />
                            </div>

                            {mode === "Rotating" && (
                                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
                                    <div className="space-y-2">
                                        <Label>Días del ciclo</Label>
                                        <Input
                                            type="number"
                                            min={CYCLE_LENGTH_LIMITS.min}
                                            max={CYCLE_LENGTH_LIMITS.max}
                                            value={cycleLength}
                                            onChange={(e) => {
                                                const n = Number(e.target.value)
                                                if (!Number.isFinite(n)) return
                                                const clamped = Math.min(CYCLE_LENGTH_LIMITS.max, Math.max(CYCLE_LENGTH_LIMITS.min, n))
                                                setCycleLength(clamped)
                                                setInitialDayNumber((d) => Math.min(d, clamped))
                                            }}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Inicio del ciclo</Label>
                                        <DatePicker
                                            value={startDate}
                                            onChange={setStartDate}
                                            minDate={parseLocalDate(currentPeriod?.startDate?.split("T")[0])}
                                            maxDate={parseLocalDate(currentPeriod?.endDate?.split("T")[0])}
                                            className="h-10 text-sm"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Ese día es el…</Label>
                                        <Select
                                            value={String(Math.min(initialDayNumber, maxDay))}
                                            onValueChange={(v) => setInitialDayNumber(Number(v))}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {dayNumbers.map((n) => (
                                                    <SelectItem key={n} value={String(n)}>
                                                        {scheduleDayLabel("Rotating", n)}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Franjas */}
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-medium text-foreground">Franjas horarias</h4>
                                    <Badge variant="secondary">
                                        {slots.length} {slots.length === 1 ? "franja" : "franjas"}
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-3">
                                    {mode === "Weekly" && (
                                        <Label
                                            htmlFor="schedule-weekend"
                                            className="cursor-pointer text-xs font-normal text-muted-foreground"
                                        >
                                            <Checkbox
                                                id="schedule-weekend"
                                                checked={showWeekend || weekendHasSlots}
                                                disabled={weekendHasSlots}
                                                onCheckedChange={(checked) => setShowWeekend(checked === true)}
                                            />
                                            Sábado y domingo
                                        </Label>
                                    )}
                                    {detectedBaseSlots.length > 0 && slots.length === 0 && (
                                        <Button type="button" variant="outline" size="sm" onClick={() => setSlots(detectedBaseSlots)}>
                                            <Sparkles className="size-4" />
                                            Usar el horario de la clase
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {outOfRangeCount > 0 && (
                                <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
                                    <span className="flex items-center gap-2">
                                        <AlertTriangle className="size-4 shrink-0" />
                                        {outOfRangeCount} {outOfRangeCount === 1 ? "franja queda" : "franjas quedan"} fuera de los {maxDay} días del horario.
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSlots((prev) => prev.filter((s) => s.dayNumber <= maxDay))}
                                    >
                                        Quitarlas
                                    </Button>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {visibleDays.map((dayNum) => {
                                    const daySlots = slots
                                        .map((s, idx) => ({ ...s, idx }))
                                        .filter((s) => s.dayNumber === dayNum)
                                        .sort((a, b) => a.startTime.localeCompare(b.startTime))
                                    const error = dayErrors[dayNum]
                                    const adding = draft?.dayNumber === dayNum

                                    return (
                                        <div
                                            key={dayNum}
                                            className={`flex flex-col gap-2 rounded-lg border bg-card p-3 ${
                                                error ? "border-destructive/60" : "border-border"
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-foreground">
                                                    {scheduleDayLabel(mode, dayNum)}
                                                </p>
                                                {!adding && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => handleOpenDraft(dayNum)}
                                                        aria-label={`Agregar franja a ${scheduleDayLabel(mode, dayNum)}`}
                                                    >
                                                        <Plus className="size-4" />
                                                    </Button>
                                                )}
                                            </div>

                                            {daySlots.map((s) => (
                                                <div
                                                    key={s.idx}
                                                    className="flex items-center justify-between gap-2 rounded-md bg-muted/50 px-2 py-1.5"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-medium text-foreground">
                                                            {s.startTime} – {s.endTime}
                                                        </p>
                                                        {s.room && (
                                                            <p className="truncate text-xs text-muted-foreground">{s.room}</p>
                                                        )}
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        onClick={() => setSlots((prev) => prev.filter((_, i) => i !== s.idx))}
                                                        aria-label="Quitar franja"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </div>
                                            ))}

                                            {adding && draft && (
                                                <div className="space-y-2">
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">Inicio</Label>
                                                        <TimePicker value={draft.startTime} onChange={(v) => setDraft({ ...draft, startTime: v })} />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-xs text-muted-foreground">Fin</Label>
                                                        <TimePicker value={draft.endTime} onChange={(v) => setDraft({ ...draft, endTime: v })} />
                                                    </div>
                                                    <Input
                                                        placeholder="Aula (opcional)"
                                                        value={draft.room}
                                                        onChange={(e) => setDraft({ ...draft, room: e.target.value })}
                                                    />
                                                    {draft.startTime && draft.endTime && draft.startTime >= draft.endTime && (
                                                        <p className="text-xs text-destructive">El inicio debe ser anterior al fin.</p>
                                                    )}
                                                    <div className="flex justify-end gap-2">
                                                        <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
                                                            Cancelar
                                                        </Button>
                                                        <Button type="button" size="sm" disabled={!draftIsValid} onClick={handleConfirmDraft}>
                                                            Añadir
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}

                                            {!adding && daySlots.length === 0 && (
                                                <p className="text-xs text-muted-foreground">Sin clase</p>
                                            )}
                                            {error && <p className="text-xs text-destructive">{error}</p>}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Barra lateral: definición del tipo de horario elegido */}
                    <aside className="hidden w-64 shrink-0 overflow-y-auto rounded-lg border border-border bg-muted/30 p-4 lg:block">
                        <ModeDefinition mode={mode} />
                    </aside>
                </div>

                <DialogFooter className="items-center sm:justify-between">
                    {mode === "Weekly" && otherPeriods.length > 0 ? (
                        <Label htmlFor="schedule-apply-all" className="cursor-pointer text-sm font-normal text-muted-foreground">
                            <Checkbox
                                id="schedule-apply-all"
                                checked={applyToAll}
                                onCheckedChange={(checked) => setApplyToAll(checked === true)}
                            />
                            Aplicar también a los demás periodos
                        </Label>
                    ) : (
                        <span />
                    )}
                    <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                    <Button type="button" disabled={hasErrors || slots.length === 0 || isSaving} onClick={handleSave}>
                        {isSaving ? "Guardando…" : "Guardar horario"}
                    </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
