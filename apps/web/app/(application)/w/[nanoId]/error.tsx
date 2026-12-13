"use client"

import { useEffect } from "react"
import { Button } from "@workspace/ui/components/button"
import { AlertCircle, RotateCcw } from "lucide-react"

export default function WorkspaceError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error("[WorkspaceError]", error)
    }, [error])

    return (
        <div className="flex-1 flex items-center justify-center p-6 bg-background">
            <div className="max-w-md w-full rounded-lg border border-border bg-card p-6 text-center space-y-4 shadow-sm">
                <div className="size-10 rounded-lg border border-border bg-destructive-subtle text-destructive flex items-center justify-center mx-auto">
                    <AlertCircle className="size-5" />
                </div>
                <div className="space-y-1">
                    <h2 className="text-base font-semibold text-foreground">
                        Ocurrió un inconveniente al cargar esta vista
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                        Tus datos están a salvo. Puedes intentar recargar esta sección para continuar con tu trabajo.
                    </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1">
                    <Button size="sm" onClick={reset} className="gap-1.5">
                        <RotateCcw className="size-4" />
                        <span>Reintentar</span>
                    </Button>
                </div>
            </div>
        </div>
    )
}

