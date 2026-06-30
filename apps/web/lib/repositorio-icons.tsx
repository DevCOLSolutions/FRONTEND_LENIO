import { Folder, FileText, StickyNote, FileStack, File } from "lucide-react"
import { RepoNode } from "@/types/RepoNode"
import { lenioPalette } from "@/lib/palette"

interface RepoIconProps {
    type: RepoNode["type"]
    paletteId?: string
    size?: number
}

export function RepoIcon({ type, paletteId, size = 18 }: RepoIconProps) {
    if (type === "folder") {
        const color = lenioPalette.find(c => c.id === paletteId)
        return (
            <Folder
                size={size}
                style={{ color: color?.hex ?? "#94a3b8" }}
                fill={color?.hex ? `${color.hex}33` : undefined}
            />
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