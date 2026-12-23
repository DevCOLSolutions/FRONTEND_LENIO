import { Check, CircleAlert, Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import type { SaveState } from "./use-autosave"

/** Dice en qué va el guardado automático. */
export function SaveStatus({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
    return (
        <div role="status" className="flex min-h-9 items-center gap-2 text-xs text-muted-foreground">
            {state.kind === "idle" && "Los cambios se guardan automáticamente"}
            {state.kind === "saving" && (
                <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Guardando…
                </>
            )}
            {state.kind === "saved" && (
                <>
                    <Check className="size-3.5 text-primary" />
                    Guardado
                </>
            )}
            {state.kind === "incomplete" && state.message}
            {state.kind === "error" && (
                <>
                    <CircleAlert className="size-3.5 text-destructive" />
                    No se guardó
                    <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                        Reintentar
                    </Button>
                </>
            )}
        </div>
    )
}
