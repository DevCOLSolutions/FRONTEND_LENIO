"use client"

import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"

export interface FormWizardStep {
    id: string
    label: string
    description?: string
    icon?: React.ReactNode
    disabled?: boolean
}

export interface FormWizardTemplateProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description?: string
    steps: FormWizardStep[]
    activeStepId: string
    onSelectStep: (stepId: string) => void
    footer?: React.ReactNode
    children: React.ReactNode
    className?: string
}

export function FormWizardTemplate({
    open,
    onOpenChange,
    title,
    description,
    steps,
    activeStepId,
    onSelectStep,
    footer,
    children,
    className,
}: FormWizardTemplateProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showGlow
                className={cn(
                    "sm:max-w-3xl p-0 gap-0 rounded-lg border border-border bg-card overflow-hidden max-h-[88vh] flex flex-col",
                    className
                )}
            >
                <div className="flex flex-1 min-h-0 flex-col sm:flex-row">
                    {/* Sidebar interno de navegación */}
                    <aside className="sm:w-56 shrink-0 border-b sm:border-b-0 sm:border-r border-border bg-muted/20 p-4 space-y-4">
                        <DialogHeader className="space-y-1 text-left">
                            <DialogTitle className="text-base font-semibold text-foreground">
                                {title}
                            </DialogTitle>
                            {description && (
                                <DialogDescription className="text-xs text-muted-foreground">
                                    {description}
                                </DialogDescription>
                            )}
                        </DialogHeader>

                        <nav aria-label="Pasos del formulario" className="flex sm:flex-col gap-1 overflow-x-auto">
                            {steps.map((step) => {
                                const isActive = step.id === activeStepId
                                return (
                                    <button
                                        key={step.id}
                                        type="button"
                                        disabled={step.disabled}
                                        onClick={() => onSelectStep(step.id)}
                                        className={cn(
                                            "flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer shrink-0",
                                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            "disabled:pointer-events-none disabled:opacity-50",
                                            isActive
                                                ? "bg-card text-foreground border border-border shadow-xs"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                        )}
                                    >
                                        {step.icon && (
                                            <span className="shrink-0 [&>svg]:size-4">
                                                {step.icon}
                                            </span>
                                        )}
                                        <span className="truncate">{step.label}</span>
                                    </button>
                                )
                            })}
                        </nav>
                    </aside>

                    {/* Contenido principal + footer */}
                    <div className="flex-1 min-w-0 flex flex-col min-h-0">
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {children}
                        </div>

                        {footer && (
                            <div className="px-6 py-3.5 border-t border-border bg-muted/20 flex items-center justify-end gap-2 shrink-0">
                                {footer}
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

