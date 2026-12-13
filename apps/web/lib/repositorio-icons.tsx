import { FileText, StickyNote, FileStack, File, Users } from "lucide-react"
import { RepoNode } from "@/types/RepoNode"
import { lenioPalette } from "@/lib/palette"
import { FolderIcon } from "@/components/application/icons/folder-icon"

interface RepoIconProps {
    type: RepoNode["type"]
    /** Id de la paleta Lenio (por ejemplo "sage"). */
    paletteId?: string
    /** Color guardado en la carpeta: puede ser un id de la paleta o un color hex. */
    color?: string | null
    size?: number
    /** Muestra un distintivo de "compartido" en la esquina inferior derecha. */
    shared?: boolean
}

/** Resuelve el color de una carpeta a partir del id de paleta o de un hex. */
export function resolveFolderColor(paletteId?: string, color?: string | null): string | undefined {
    const byId = lenioPalette.find((c) => c.id === (paletteId ?? color))
    if (byId) return byId.hex
    if (color && /^#|^rgb|^hsl|^var\(/i.test(color)) return color
    return undefined
}

export function RepoIcon({ type, paletteId, color, size = 18, shared = false }: RepoIconProps) {
    if (type === "folder") {
        const folder = <FolderIcon size={size} color={resolveFolderColor(paletteId, color)} />
        if (!shared) return folder

        const badgeSize = Math.max(18, Math.round(size * 0.65))
        return (
            <span className="relative inline-flex shrink-0">
                {folder}
                <span
                    className="absolute -bottom-1.5 -right-1.5 flex items-center justify-center rounded-full border border-border bg-background text-muted-foreground"
                    style={{ width: badgeSize, height: badgeSize }}
                    title="Compartida con estudiantes"
                >
                    <Users style={{ width: badgeSize * 0.62, height: badgeSize * 0.62 }} />
                </span>
            </span>
        )
    }

    switch (type) {
        case "document":
            return <FileText size={size} className="text-muted-foreground" />
        case "note":
            return <StickyNote size={size} className="text-muted-foreground" />
        case "format":
            return <FileStack size={size} className="text-muted-foreground" />
        default:
            return <File size={size} className="text-muted-foreground" />
    }
}
