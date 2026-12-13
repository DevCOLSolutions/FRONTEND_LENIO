"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { ArrowLeft, ArrowRight, GraduationCap, Loader2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface WizardFooterProps {
    currentStep: number
    totalSteps: number
    onBack: () => void
    onNext: () => void
    onSubmit?: () => void
    isSubmitting?: boolean
    canContinue?: boolean
    className?: string
}

export function WizardFooter({
    currentStep,
    totalSteps = 4,
    onBack,
    onNext,
    onSubmit,
    isSubmitting = false,
    canContinue = true,
    className,
}: WizardFooterProps) {
    const isLastStep = currentStep === totalSteps

    return (
        <footer
            className={cn(
                "flex h-16 shrink-0 items-center justify-between border-t border-border/60 bg-popover px-6 select-none",
                className
            )}
        >
            <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
                <ArrowLeft className="size-4" />
                {currentStep === 1 ? "Cancelar" : "Volver"}
            </Button>

            {isLastStep ? (
                <Button type="button" onClick={onSubmit} disabled={isSubmitting || !canContinue}>
                    {isSubmitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Creando clase...
                        </>
                    ) : (
                        <>
                            <GraduationCap className="size-4" />
                            Crear clase
                        </>
                    )}
                </Button>
            ) : (
                <Button type="button" onClick={onNext} disabled={!canContinue || isSubmitting}>
                    Continuar
                    <ArrowRight className="size-4" />
                </Button>
            )}
        </footer>
    )
}
