"use client"

import { AlertCircle, CheckCircle2, Info, ShieldAlert, TriangleAlert, X } from "lucide-react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import type { AppAlert } from "@/store/alert-store"

const TONE: Record<AppAlert["tone"], { icon: React.ElementType; alert: string; iconClass: string }> = {
    success: { icon: CheckCircle2, alert: "border-primary/30", iconClass: "text-primary" },
    error: { icon: AlertCircle, alert: "border-destructive/40", iconClass: "text-destructive" },
    denied: { icon: ShieldAlert, alert: "border-destructive/40", iconClass: "text-destructive" },
    warning: { icon: TriangleAlert, alert: "border-amber-500/40", iconClass: "text-amber-600 dark:text-amber-400" },
    info: { icon: Info, alert: "border-border", iconClass: "text-muted-foreground" },
    progress: { icon: Spinner, alert: "border-border", iconClass: "text-primary" },
}

/** Un aviso de Lenio: el Alert de shadcn con icono y color según el tipo. */
export function AlertCard({ alert, onClose, className }: { alert: AppAlert; onClose?: () => void; className?: string }) {
    const tone = TONE[alert.tone]
    const Icon = tone.icon
    return (
        <Alert
            variant={alert.tone === "error" || alert.tone === "denied" ? "destructive" : "default"}
            className={cn(
                "shadow-md",
                alert.action ? "pr-28" : "pr-12",
                alert.icon && "grid-cols-[auto_1fr] gap-x-2.5 *:data-[slot=alert-description]:col-start-2 *:data-[slot=alert-title]:col-start-2",
                tone.alert,
                className
            )}
        >
            {alert.icon ? (
                <span className="row-span-2 flex size-6 translate-y-px items-center justify-center">{alert.icon}</span>
            ) : (
                <Icon className={tone.iconClass} />
            )}
            <AlertTitle>{alert.title}</AlertTitle>
            {alert.description && <AlertDescription>{alert.description}</AlertDescription>}
            {alert.tone === "progress" && alert.progress !== undefined && (
                <div
                    className="col-start-2 mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={alert.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                        style={{ width: `${Math.max(alert.progress, 3)}%` }}
                    />
                </div>
            )}
            {/* Si el aviso tiene una acción (Deshacer, Reintentar), esa es su único botón y va arriba a la derecha; sin acción, el de cerrar */}
            {alert.action ? (
                <AlertAction>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            alert.action?.onClick()
                            onClose?.()
                        }}
                    >
                        {alert.action.label}
                    </Button>
                </AlertAction>
            ) : (
                onClose && (
                    <AlertAction>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground"
                            onClick={onClose}
                            aria-label="Cerrar aviso"
                        >
                            <X className="size-4" />
                        </Button>
                    </AlertAction>
                )
            )}
        </Alert>
    )
}
