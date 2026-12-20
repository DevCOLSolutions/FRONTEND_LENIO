"use client"

import Image from "next/image"
import { Award, BookOpen, CalendarRange, Check, CheckCircle2, Palette, PenLine, type LucideIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

export interface WizardStepInfo {
    number: number
    title: string
    icon: LucideIcon
}

interface WizardSidebarProps {
    currentStep: number
    /** Pasos del asistente; por defecto, los de «Nueva clase». */
    steps?: WizardStepInfo[]
    title?: string
    description?: string
    maxAllowedStep?: number
    onStepClick?: (step: number) => void
}

const STEPS = [
    { number: 1, title: "Datos curriculares", icon: BookOpen },
    { number: 2, title: "Datos de la clase", icon: PenLine },
    { number: 3, title: "Periodos", icon: CalendarRange },
    { number: 4, title: "Escala de valoración", icon: Award },
    { number: 5, title: "Estilo", icon: Palette },
    { number: 6, title: "Revisar y crear", icon: CheckCircle2 },
]

/** Barra lateral del asistente: marca, título y lista vertical de pasos. */
export function WizardSidebar({
    currentStep,
    steps = STEPS,
    title = "Creemos tu clase nueva",
    description = "Completa estos pasos para preparar tu clase.",
    maxAllowedStep = steps.length,
    onStepClick,
}: WizardSidebarProps) {
    return (
        <aside className="hidden w-72 shrink-0 flex-col gap-8 border-r border-border bg-muted/30 p-6 md:flex">
            <div className="flex items-center gap-2">
                <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                <span className="font-heading text-lg font-semibold">Lenio</span>
            </div>

            <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>

            <nav aria-label="Progreso del asistente">
                <ol className="flex flex-col gap-1">
                    {steps.map((step) => {
                        const isCompleted = currentStep > step.number
                        const isCurrent = currentStep === step.number
                        const isClickable = Boolean(onStepClick) && step.number <= maxAllowedStep

                        return (
                            <li key={step.number}>
                                <Button
                                    type="button"
                                    variant={isCurrent ? "secondary" : "ghost"}
                                    disabled={!isClickable}
                                    onClick={() => onStepClick?.(step.number)}
                                    aria-current={isCurrent ? "step" : undefined}
                                    className={cn(
                                        "h-10 w-full justify-start gap-3 px-2 text-sm font-normal disabled:opacity-100",
                                        !isCurrent && "text-muted-foreground"
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "flex size-6 shrink-0 items-center justify-center rounded-lg border text-xs font-medium",
                                            isCurrent && "border-primary bg-primary text-primary-foreground",
                                            isCompleted && "border-primary/30 bg-primary/10 text-primary",
                                            !isCurrent && !isCompleted && "border-border bg-card"
                                        )}
                                    >
                                        {isCompleted ? <Check className="size-3.5" /> : step.number}
                                    </span>
                                    <span className={cn("truncate", isCurrent && "font-medium text-foreground")}>
                                        {step.title}
                                    </span>
                                </Button>
                            </li>
                        )
                    })}
                </ol>
            </nav>
        </aside>
    )
}

/** Resumen compacto del paso actual para pantallas pequeñas, donde no cabe la barra lateral. */
export function WizardMobileProgress({ currentStep, steps = STEPS }: { currentStep: number; steps?: WizardStepInfo[] }) {
    const step = steps.find((s) => s.number === Math.min(currentStep, steps.length))
    return (
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 pr-14 text-sm md:hidden">
            <span className="text-muted-foreground">
                Paso {Math.min(currentStep, steps.length)} de {steps.length}
            </span>
            <span className="font-medium">{step?.title}</span>
        </div>
    )
}
