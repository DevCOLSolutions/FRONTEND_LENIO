import { lenioIcons, lucideIconMap } from "@/lib/icons"
import { EMOJI_BY_ID } from "@/lib/icon-catalog/emoji-catalog"
import { WORKSPACE_ICON_BY_ID } from "@/lib/icon-catalog/workspace-icon-catalog"

interface WorkspaceIconProps {
    iconId?: string | null
    size?: number
}

/** Dibuja el ícono guardado de una clase (emoji) o de un espacio (lucide). Entiende también los ids anteriores. */
export function WorkspaceIcon({ iconId, size = 16 }: WorkspaceIconProps) {
    const emoji = iconId ? EMOJI_BY_ID.get(iconId) : undefined
    if (emoji) {
        return (
            <span style={{ fontSize: size, lineHeight: 1, display: "block" }}>
                {emoji}
            </span>
        )
    }

    const workspaceIcon = iconId ? WORKSPACE_ICON_BY_ID.get(iconId) : undefined
    if (workspaceIcon) {
        const Icon = workspaceIcon.icon
        return <Icon size={size} />
    }

    // Ids anteriores (maletín, libro, emoji-school…): se siguen dibujando para no romper lo ya guardado.
    const icon = lenioIcons.find(i => i.id === iconId) || lenioIcons[0]
    if (!icon) return null

    if (icon.type === "emoji") {
        return (
            <span style={{ fontSize: size, lineHeight: 1, display: "block" }}>
                {icon.value}
            </span>
        )
    }

    const LucideIcon = lucideIconMap[icon.value]
    if (!LucideIcon) return null

    return <LucideIcon size={size} />
}
