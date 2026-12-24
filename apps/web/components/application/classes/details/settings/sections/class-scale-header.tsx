import { BookTemplate } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { originDescription, type ScaleOrigin } from "@/lib/class-scale"

/** Título de la escala de la clase, de dónde viene y las acciones para cambiarla o guardarla. */
export function ClassScaleHeader({ origin, onChange, onSave }: { origin: ScaleOrigin; onChange: () => void; onSave: () => void }) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium text-foreground">Escala de valoración de esta clase</h3>
                    {origin.kind === "from" && origin.modified && <Badge variant="secondary">Con cambios</Badge>}
                </div>
                {origin.kind !== "none" ? (
                    <p className="flex w-fit items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-foreground">
                        <BookTemplate className="size-4 shrink-0 text-primary" />
                        {originDescription(origin)}
                    </p>
                ) : (
                    <p className="text-xs text-muted-foreground">{originDescription(origin)}</p>
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onChange}>
                    Usar otra plantilla
                </Button>
                {/* Si ya es una escala guardada y no se ha cambiado, guardarla otra vez solo la repetiría */}
                {!(origin.kind === "saved" || (origin.kind === "from" && !origin.modified)) && (
                    <Button type="button" variant="outline" size="sm" onClick={onSave}>
                        Guardar como plantilla
                    </Button>
                )}
            </div>
        </div>
    )
}
