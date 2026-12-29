"use client"

import { useId } from "react"
import { Coffee, Plus, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { cn } from "@workspace/ui/lib/utils"
import { TimePicker } from "@/components/ui/time-picker"
import { lessonsPerWeek, timedBlocks, WEEK_DAYS, type ShiftBlockDraft, type ShiftDraft } from "@/lib/academic/school-shifts"
import { STAGE_LABELS } from "@/lib/academic/stages"
import type { EducationalStage } from "@/types/academic-hierarchy"

const DEFAULT_LESSON = 55
const DEFAULT_BREAK = 20

interface ShiftCardProps {
    shift: ShiftDraft
    /** Los niveles entre los que se elige. Vacío si la jornada es de todos. */
    stages: EducationalStage[]
    disabled: boolean
    onChange: (shift: ShiftDraft) => void
    onToggleStage: (stage: EducationalStage) => void
    onRemove?: () => void
}

/** Una jornada: a qué hora empieza, qué días y cuánto dura cada clase y cada descanso. */
export function ShiftCard({ shift, stages, disabled, onChange, onToggleStage, onRemove }: ShiftCardProps) {
    const id = useId()
    const blocks = timedBlocks(shift)
    const lessons = shift.blocks.filter((b) => !b.isBreak)
    const lessonMinutes = lessons.length > 0 && lessons.every((b) => b.minutes === lessons[0]!.minutes) ? lessons[0]!.minutes : ""

    const setBlocks = (next: ShiftBlockDraft[]) => onChange({ ...shift, blocks: next })
    const setMinutes = (index: number, text: string) => setBlocks(shift.blocks.map((b, i) => (i === index ? { ...b, minutes: Number(text) } : b)))
    const toggleDay = (day: number) =>
        onChange({ ...shift, days: shift.days.includes(day) ? shift.days.filter((d) => d !== day) : [...shift.days, day].sort() })

    return (
        <section className="space-y-5 rounded-lg border border-border bg-card p-4" aria-label={shift.name}>
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <Label htmlFor={`${id}-name`}>Nombre de la jornada</Label>
                    <Input id={`${id}-name`} value={shift.name} maxLength={60} disabled={disabled} onChange={(e) => onChange({ ...shift, name: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor={`${id}-start`}>Hora de entrada</Label>
                    <TimePicker id={`${id}-start`} value={shift.start} disabled={disabled} onChange={(start) => onChange({ ...shift, start })} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor={`${id}-lesson`}>Minutos de cada clase</Label>
                    <Input
                        id={`${id}-lesson`}
                        type="number"
                        min={5}
                        max={240}
                        value={lessonMinutes}
                        placeholder="Varían"
                        disabled={disabled}
                        onChange={(e) => setBlocks(shift.blocks.map((b) => (b.isBreak ? b : { ...b, minutes: Number(e.target.value) })))}
                    />
                </div>
            </div>

            {stages.length > 0 && (
                <Choices label="Niveles">
                    {stages.map((stage) => (
                        <Choice key={stage} on={shift.stages.includes(stage)} disabled={disabled} onClick={() => onToggleStage(stage)}>
                            {STAGE_LABELS[stage] ?? stage}
                        </Choice>
                    ))}
                </Choices>
            )}
            <Choices label="Días de clase">
                {WEEK_DAYS.map((day) => (
                    <Choice key={day.number} on={shift.days.includes(day.number)} disabled={disabled} onClick={() => toggleDay(day.number)}>
                        {day.name}
                    </Choice>
                ))}
            </Choices>

            <ol className="divide-y divide-border rounded-lg border border-border">
                {blocks.map((b, i) => (
                    <li key={i} className={cn("flex items-center gap-2 px-3 py-2 text-sm", b.isBreak && "bg-muted/40 text-muted-foreground")}>
                        <span className="w-20 shrink-0">{b.label}</span>
                        <span className="tabular-nums">
                            {b.startTime} – {b.endTime}
                        </span>
                        <span className="ml-auto flex items-center gap-1">
                            <Input
                                type="number"
                                min={5}
                                max={240}
                                value={b.minutes || ""}
                                disabled={disabled}
                                aria-label={`Minutos de ${b.label}, ${b.startTime}`}
                                onChange={(e) => setMinutes(i, e.target.value)}
                                className="h-8 w-16"
                            />
                            <span className="text-xs text-muted-foreground">min</span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className={cn("size-8", (b.isBreak || !blocks[i + 1] || blocks[i + 1]!.isBreak) && "invisible")}
                                disabled={disabled}
                                aria-label={`Agregar un descanso después de la ${b.label}`}
                                title="Agregar un descanso después"
                                onClick={() => setBlocks([...shift.blocks.slice(0, i + 1), { minutes: DEFAULT_BREAK, isBreak: true }, ...shift.blocks.slice(i + 1)])}
                            >
                                <Coffee className="size-4" />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                disabled={disabled}
                                aria-label={`Quitar ${b.label}, ${b.startTime}`}
                                onClick={() => setBlocks(shift.blocks.filter((_, x) => x !== i))}
                            >
                                <X className="size-4" />
                            </Button>
                        </span>
                    </li>
                ))}
            </ol>

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => setBlocks([...shift.blocks, { minutes: lessons[lessons.length - 1]?.minutes || DEFAULT_LESSON, isBreak: false }])}
                >
                    <Plus className="size-4" />
                    Agregar hora
                </Button>
                <p className="text-sm text-muted-foreground">
                    {lessonsPerWeek(shift)} horas de clase a la semana
                    {blocks.length > 0 && ` · salida a las ${blocks[blocks.length - 1]!.endTime}`}
                </p>
                {onRemove && (
                    <Button type="button" variant="ghost" size="sm" className="ml-auto text-destructive" disabled={disabled} onClick={onRemove}>
                        Quitar jornada
                    </Button>
                )}
            </div>
        </section>
    )
}

function Choices({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5" role="group" aria-label={label}>
            <p className="text-sm font-medium text-foreground">{label}</p>
            <div className="flex flex-wrap gap-1.5">{children}</div>
        </div>
    )
}

function Choice({ on, children, ...props }: { on: boolean; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <Button type="button" size="sm" variant="outline" aria-pressed={on} className={cn(on ? "border-primary bg-accent" : "text-muted-foreground")} {...props}>
            {children}
        </Button>
    )
}
