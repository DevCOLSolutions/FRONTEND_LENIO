import { lenioIcons, lucideIconMap } from "@/lib/icons"

interface WorkspaceIconProps {
    iconId?: string | null
    size?: number
}

export function WorkspaceIcon({ iconId, size = 16 }: WorkspaceIconProps) {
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