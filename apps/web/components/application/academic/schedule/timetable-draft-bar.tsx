import { Button } from "@workspace/ui/components/button"

interface TimetableDraftBarProps {
    title: string
    description: string
    canSave: boolean
    isSaving: boolean
    onDiscard: () => void
    onSave: () => void
}

/** Avisa que el horario que se ve todavía no está guardado. */
export function TimetableDraftBar({ title, description, canSave, isSaving, onDiscard, onSave }: TimetableDraftBarProps) {
    return (
        <section className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-0.5" aria-live="polite">
                <h2 className="text-sm font-medium text-foreground">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="flex shrink-0 gap-2">
                <Button type="button" variant="outline" onClick={onDiscard} disabled={isSaving}>
                    Descartar
                </Button>
                <Button type="button" onClick={onSave} disabled={isSaving || !canSave}>
                    Guardar horario
                </Button>
            </div>
        </section>
    )
}
