import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import type { Workspace } from "@/types/workspace"
import { WorkspaceIcon } from "./workspace-icons"

const SIZES = {
    sm: { box: "size-8", icon: 18 },
    md: { box: "size-9", icon: 18 },
} as const

interface WorkspaceAvatarProps {
    workspace: Pick<Workspace, "paletteId" | "iconId" | "name">
    size?: keyof typeof SIZES
    className?: string
}

/** La caja de un espacio de trabajo: su color de la paleta y su icono. */
export function WorkspaceAvatar({ workspace, size = "md", className }: WorkspaceAvatarProps) {
    const s = SIZES[size]
    const color = lenioPalette.find((c) => c.id === workspace.paletteId)

    return (
        <span
            className={cn("flex shrink-0 items-center justify-center rounded-lg bg-muted text-foreground", s.box, className)}
            style={color ? { backgroundColor: color.hex, color: color.text } : undefined}
        >
            <WorkspaceIcon iconId={workspace.iconId} size={s.icon} />
        </span>
    )
}
