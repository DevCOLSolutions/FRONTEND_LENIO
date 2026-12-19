import { cn } from "@workspace/ui/lib/utils"
import { resolveWorkspacePalette } from "@/lib/palette"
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
    const color = resolveWorkspacePalette(workspace.paletteId)

    return (
        <span
            className={cn("flex shrink-0 items-center justify-center rounded-lg", s.box, className)}
            style={{ backgroundColor: color.hex, color: color.text }}
        >
            <WorkspaceIcon iconId={workspace.iconId} size={s.icon} />
        </span>
    )
}
