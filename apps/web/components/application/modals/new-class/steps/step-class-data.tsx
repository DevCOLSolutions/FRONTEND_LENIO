"use client"

import { Clock, PenLine } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { TimePicker } from "@/components/ui/time-picker"
import { Label } from "@workspace/ui/components/label"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { DiaSemana } from "@/types/classes"
import { WizardFormState } from "../types"
import { StepHeader } from "../step-header"
import { FieldError, FieldLabel, WizardCard } from "../wizard-fields"
import { useClassCurriculum } from "../use-class-curriculum"

interface StepClassDataProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
    fieldErrors: Record<string, string | undefined>
}

const WEEK_DAYS_OPTIONS: Array<{ id: DiaSemana; label: string; short: string }> = [
    { id: "lunes", label: "Lunes", short: "Lun" },
    { id: "martes", label: "Martes", short: "Mar" },
    { id: "miercoles", label: "Miércoles", short: "Mié" },
    { id: "jueves", label: "Jueves", short: "Jue" },
    { id: "viernes", label: "Viernes", short: "Vie" },
    { id: "sabado", label: "Sábado", short: "Sáb" },
    { id: "domingo", label: "Domingo", short: "Dom" },
]

/** Paso 2: el nombre de la clase, el salón y el horario semanal. */
export function StepClassData({ formData, onChange, fieldErrors }: StepClassDataProps) {
    const { suggestedIcon } = useClassCurriculum(formData, onChange)

    // Horario semanal: cada día puede tener su propia hora. Al elegir un día nuevo se copia la hora del último día elegido.
    const slots = formData.schedules || []
    const orderedSlots = WEEK_DAYS_OPTIONS.flatMap((d) => slots.filter((s) => s.dia === d.id))

    function handleToggleDay(day: DiaSemana) {
        if (slots.some((s) => s.dia === day)) {
            onChange({ schedules: slots.filter((s) => s.dia !== day) })
        } else {
            const last = slots[slots.length - 1]
            onChange({ schedules: [...slots, { dia: day, horaInicio: last?.horaInicio ?? "", horaFin: last?.horaFin ?? "" }] })
        }
    }

    function handleTimeChange(day: DiaSemana, field: "horaInicio" | "horaFin", value: string) {
        onChange({ schedules: slots.map((s) => (s.dia === day ? { ...s, [field]: value } : s)) })
    }

    return (
        <TooltipProvider delayDuration={150}>
            <div className="mx-auto max-w-4xl space-y-4">
                <StepHeader title="Datos de la clase" description="Cómo la vas a ver tú y tus estudiantes." />

                <WizardCard title="Identidad" subtitle="Lenio sugirió el nombre con la asignatura y el grupo." icon={PenLine}>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3">
                        <div className="space-y-1.5 sm:col-span-2">
                            <FieldLabel
                                htmlFor="class-name-input"
                                required
                                help="Es el nombre que verás tú y tus estudiantes. Puedes escribir el que prefieras."
                            >
                                Nombre de la clase
                            </FieldLabel>
                            <Input
                                id="class-name-input"
                                value={formData.name}
                                onChange={(e) => onChange({ name: e.target.value, isNameManuallyEdited: true, ...suggestedIcon(e.target.value) })}
                                placeholder="Ej: Matemáticas 9A"
                                aria-invalid={Boolean(fieldErrors.name)}
                            />
                            <FieldError message={fieldErrors.name} />
                        </div>
                        <div className="space-y-1.5">
                            <FieldLabel optional help="El lugar donde das la clase, por ejemplo Aula 204 o Laboratorio.">
                                Aula o salón
                            </FieldLabel>
                            <Input placeholder="Ej: Aula 204" value={formData.classroom || ""} onChange={(e) => onChange({ classroom: e.target.value })} />
                        </div>
                    </div>
                </WizardCard>

                <WizardCard
                    title="Horario semanal"
                    subtitle="Con tu horario podrás tomar asistencia y verás tus clases en la agenda. Es opcional."
                    icon={Clock}
                >
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">¿Qué días la ves?</Label>
                        <div className="flex flex-wrap gap-2">
                            {WEEK_DAYS_OPTIONS.map((day) => {
                                const isSelected = slots.some((s) => s.dia === day.id)
                                return (
                                    <Button
                                        type="button"
                                        key={day.id}
                                        variant={isSelected ? "default" : "outline"}
                                        onClick={() => handleToggleDay(day.id)}
                                        title={day.label}
                                        aria-pressed={isSelected}
                                        className="min-w-12"
                                    >
                                        {day.short}
                                    </Button>
                                )
                            })}
                        </div>
                    </div>

                    {orderedSlots.length > 0 && (
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">¿A qué hora?</Label>
                            <div className="grid grid-cols-1 gap-2">
                                {orderedSlots.map((slot) => {
                                    const day = WEEK_DAYS_OPTIONS.find((d) => d.id === slot.dia)
                                    const incomplete = !slot.horaInicio || !slot.horaFin
                                    return (
                                        <div
                                            key={slot.dia}
                                            className={cn("flex items-center gap-2 rounded-lg border bg-card p-2", incomplete ? "border-border" : "border-primary/30")}
                                        >
                                            <span className="w-20 shrink-0 pl-1 text-sm font-medium">{day?.label}</span>
                                            <TimePicker
                                                id={`hora-inicio-${slot.dia}`}
                                                placeholder="Inicio"
                                                value={slot.horaInicio}
                                                onChange={(v) => handleTimeChange(slot.dia, "horaInicio", v)}
                                                className="min-w-0 flex-1"
                                            />
                                            <span className="text-sm text-muted-foreground">a</span>
                                            <TimePicker
                                                id={`hora-fin-${slot.dia}`}
                                                placeholder="Fin"
                                                value={slot.horaFin}
                                                onChange={(v) => handleTimeChange(slot.dia, "horaFin", v)}
                                                className="min-w-0 flex-1"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                            {orderedSlots.some((s) => !s.horaInicio || !s.horaFin) && (
                                <p className="text-xs text-muted-foreground">Los días sin hora de inicio y de fin no se guardan.</p>
                            )}
                        </div>
                    )}
                </WizardCard>
            </div>
        </TooltipProvider>
    )
}
