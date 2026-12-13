"use client"

import Image from "next/image"
import { Award, BookOpen, Check, CheckCircle2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface WizardSidebarProps {
    currentStep: number
    maxAllowedStep?: number
    onStepClick?: (step: number) => void
}

const STEPS = [
    { number: 1, title: "Información básica", icon: BookOpen },
    { number: 2, title: "Evaluación", icon: Award },
    { number: 3, title: "Revisar y crear", icon: CheckCircle2 },
]

/** Barra lateral del asistente: marca, título y lista vertical de pasos. */
export function WizardSidebar({ currentStep, maxAllowedStep = 3, onStepClick }: WizardSidebarProps) {
    return (
        <aside className="hidden w-72 shrink-0 flex-col gap-8 border-r border-border/60 bg-muted/30 p-6 md:flex">
            <div className="flex items-center gap-2">
                <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                <span className="font-heading text-lg font-semibold">Lenio</span>
            </div>

            <div className="space-y-1.5">
                <h2 className="font-heading text-2xl leading-tight font-medium tracking-tight">
                    Creemos tu clase nueva
                </h2>
                <p className="text-sm text-muted-foreground">
                    Completa estos pasos para preparar tu clase.
                </p>
            </div>

            <nav aria-label="Progreso del asistente">
                <ol className="flex flex-col">
                    {STEPS.map((step, index) => {
                        const isCompleted = currentStep > step.number
                        const isCurrent = currentStep === step.number
                        const isClickable = Boolean(onStepClick) && step.number <= maxAllowedStep
                        const isLast = index === STEPS.length - 1

                        return (
                            <li key={step.number} className="relative">
                                {!isLast && (
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            "absolute top-9 bottom-0 left-4.5 w-px -translate-x-1/2",
                                            isCompleted ? "bg-primary/40" : "bg-border"
                                        )}
                                    />
                                )}
                                <button
                                    type="button"
                                    disabled={!isClickable}
                                    onClick={() => onStepClick?.(step.number)}
                                    aria-current={isCurrent ? "step" : undefined}
                                    className={cn(
                                        "group flex w-full items-center gap-3 rounded-lg px-1 py-2 text-left text-sm transition-colors",
                                        isClickable ? "cursor-pointer" : "cursor-default",
                                        isCurrent ? "text-foreground" : "text-muted-foreground"
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors",
                                            isCurrent && "border-primary bg-primary text-primary-foreground",
                                            isCompleted && "border-primary/30 bg-primary/10 text-primary",
                                            !isCurrent && !isCompleted && "border-border bg-card"
                                        )}
                                    >
                                        {isCompleted ? <Check className="size-3.5" /> : step.number}
                                    </span>
                                    <span className={cn("truncate", isCurrent && "font-medium")}>{step.title}</span>
                                </button>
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
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3 pr-14 text-sm md:hidden">
            <span className="text-muted-foreground">
                Paso {Math.min(currentStep, STEPS.length)} de {STEPS.length}
            </span>
            <span className="font-medium">{step?.title}</span>
        </div>
    )
}
