"use client"

import { useEffect } from "react"
import { useAlertStore, type AppAlert } from "@/store/alert-store"
import { AlertCard } from "./alert-card"

function TimedAlert({ alert }: { alert: AppAlert }) {
    const dismiss = useAlertStore((s) => s.dismiss)
    useEffect(() => {
        if (alert.duration <= 0) return
        const t = setTimeout(() => dismiss(alert.id), alert.duration)
        return () => clearTimeout(t)
    }, [alert.id, alert.duration, alert.tone, alert.title, dismiss])
    return <AlertCard alert={alert} onClose={() => dismiss(alert.id)} className="animate-in duration-200 fade-in slide-in-from-bottom-2" />
}

/** Zona de los avisos: siempre abajo al centro, sin tapar los clics del resto de la pantalla. */
export function AlertViewport() {
    const alerts = useAlertStore((s) => s.alerts)
    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
            {alerts.map((a) => (
                <div key={a.id} className="pointer-events-auto w-full max-w-md">
                    <TimedAlert alert={a} />
                </div>
            ))}
        </div>
    )
}
