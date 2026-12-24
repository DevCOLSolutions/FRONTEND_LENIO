import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { originDescription, type ScaleOrigin } from "@/lib/class-scale"
import { groupHref } from "@/lib/workspace-settings-sections"

/** Título de la escala de la clase, de dónde viene y las acciones para cambiarla o guardarla. */
export function ClassScaleHeader({ origin, onChange, onSave }: { origin: ScaleOrigin; onChange: () => void; onSave: () => void }) {
    const { nanoId } = useParams<{ nanoId: string }>()

    return (
        <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium text-foreground">Escala de valoración de esta clase</h3>
                    {origin.kind === "from" && origin.modified && <Badge variant="secondary">Con cambios</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">
                    {originDescription(origin)}
                    {origin.kind !== "none" && (
                        <Link href={groupHref(nanoId, "space")} className="ml-1.5 inline-flex items-center gap-0.5 text-primary hover:underline">
                            Ver plantillas
                            <ArrowUpRight className="size-3" />
                        </Link>
                    )}
                </p>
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
