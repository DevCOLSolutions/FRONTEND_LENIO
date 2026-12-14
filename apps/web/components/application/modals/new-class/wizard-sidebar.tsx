"use client"

import Image from "next/image"
import { Award, BookOpen, CalendarRange, Check, CheckCircle2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

interface WizardSidebarProps {
    currentStep: number
    maxAllowedStep?: number
    onStepClick?: (step: number) => void
}

const STEPS = [
    { number: 1, title: "Información básica", icon: BookOpen },
    { number: 2, title: "Periodos", icon: CalendarRange },
    { number: 3, title: "Evaluación", icon: Award },
    { number: 4, title: "Revisar y crear", icon: CheckCircle2 },
]

/** Barra lateral del asistente: marca, título y lista vertical de pasos. */
export function WizardSidebar({ currentStep, maxAllowedStep = STEPS.length, onStepClick }: WizardSidebarProps) {
    return (
        <aside className="hidden w-72 shrink-0 flex-col gap-8 border-r border-border bg-muted/30 p-6 md:flex">
            <div className="flex items-center gap-2">
                <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                <span className="font-heading text-lg font-semibold">Lenio</span>
            </div>

            <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">Creemos tu clase nueva</h2>
                <p className="text-sm text-muted-foreground">Completa estos pasos para preparar tu clase.</p>
            </div>

            <nav aria-label="Progreso del asistente">
                <ol className="flex flex-col gap-1">
                    {STEPS.map((step) => {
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
export function WizardMobileProgress({ currentStep }: { currentStep: number }) {
    const step = STEPS.find((s) => s.number === Math.min(currentStep, STEPS.length))
    return (
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 pr-14 text-sm md:hidden">
            <span className="text-muted-foreground">
                Paso {Math.min(currentStep, STEPS.length)} de {STEPS.length}
            </span>
            <span className="font-medium">{step?.title}</span>
        </div>
    )
}
