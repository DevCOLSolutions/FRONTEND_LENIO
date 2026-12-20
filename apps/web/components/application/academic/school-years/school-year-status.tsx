import { Badge } from "@workspace/ui/components/badge"
import { lenioPalette } from "@/lib/palette"
import type { AcademicYear } from "@/types/academic-year"

export type YearStatusId = "active" | "planning" | "closed" | "archived"

/** Cada estado del año escolar tiene un color distinto de la paleta de Lenio: Salvia, Ámbar, Pizarra y Lavanda. */
const STATUS_STYLE: Record<YearStatusId, { label: string; paletteId: string }> = {
    active: { label: "Actual", paletteId: "sage" },
    planning: { label: "En planeación", paletteId: "amber" },
    closed: { label: "Cerrado", paletteId: "slate" },
    archived: { label: "Archivado", paletteId: "lavender" },
}

export function yearStatus(year: AcademicYear): { id: YearStatusId; label: string; hex: string } {
    const id: YearStatusId =
        year.isCurrentActive || year.status === "active" ? "active" : year.status === "planning" ? "planning" : year.status === "archived" ? "archived" : "closed"
    const style = STATUS_STYLE[id]
    const hex = lenioPalette.find((c) => c.id === style.paletteId)?.hex ?? lenioPalette[0]!.hex
    return { id, label: style.label, hex }
}

/** Etiqueta del estado: punto del color del estado y fondo suave de ese mismo color. El texto conserva el color normal para leerse bien. */
export function YearStatusBadge({ year }: { year: AcademicYear }) {
    const { label, hex } = yearStatus(year)
    return (
        <Badge variant="outline" className="gap-1.5 border-transparent text-foreground" style={{ backgroundColor: `${hex}26` }}>
            <span className="size-1.5 rounded-full" style={{ backgroundColor: hex }} aria-hidden="true" />
            {label}
        </Badge>
    )
}
