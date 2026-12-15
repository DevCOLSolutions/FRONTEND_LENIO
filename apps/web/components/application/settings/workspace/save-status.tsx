import { Check, Loader2 } from "lucide-react"

export type SaveState = { state: "idle" } | { state: "saving" } | { state: "saved"; at: string }

/** Estado de guardado automático de una tarjeta: "Guardando…" y luego "Guardado" con la hora. */
export function SaveStatus({ status }: { status: SaveState }) {
    if (status.state === "idle") return <span className="h-5" aria-hidden="true" />
    return (
        <span role="status" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            {status.state === "saving" ? (
                <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Guardando…
                </>
            ) : (
                <>
                    <Check className="size-3.5 text-success" />
                    Guardado · {status.at}
                </>
            )}
        </span>
    )
}

export const savedNow = (): SaveState => ({
    state: "saved",
    at: new Date().toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" }),
})
