"use client"

import { WorkspaceIcon, lenioIcons, lucideIconMap } from "@/lib/icons"
import { useModalStore } from "@/store/modal-store"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"

export function ChangeIconModal() {
    const { type, data, close } = useModalStore()

    const lucideOptions = lenioIcons.filter((icon) => icon.type === "lucide")
    const emojiOptions = lenioIcons.filter((icon) => icon.type === "emoji")

    function handleSelect(icon: WorkspaceIcon) {
        data?.onSelectIcon?.(icon.id)
        close()
    }

    return (
        <Dialog open={type === "change-icon"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Cambiar icono</DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    <IconGroup
                        title="Emojis"
                        icons={emojiOptions}
                        currentIconId={data?.currentIconId}
                        onSelect={handleSelect}
                    />
                    <IconGroup
                        title="Iconos"
                        icons={lucideOptions}
                        currentIconId={data?.currentIconId}
                        onSelect={handleSelect}
                    />

                </div>
            </DialogContent>
        </Dialog>
    )
}

interface IconGroupProps {
    title: string
    icons: WorkspaceIcon[]
    currentIconId?: string
    onSelect: (icon: WorkspaceIcon) => void
}

function IconGroup({ title, icons, currentIconId, onSelect }: IconGroupProps) {
    return (
        <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <div className="grid grid-cols-6 gap-2">
                {icons.map((icon) => {
                    const isSelected = icon.id === currentIconId
                    const LucideComponent =
                        icon.type === "lucide" ? lucideIconMap[icon.value] : null

                    return (
                        <button
                            type="button"
                            key={icon.id}
                            title={icon.label}
                            onClick={() => onSelect(icon)}
                            className={cn(
                                "flex h-10 w-10 items-center justify-center rounded-md border text-lg transition-colors hover:bg-muted",
                                isSelected && "border-primary bg-primary/10",
                            )}
                        >
                            {icon.type === "lucide" && LucideComponent ? (
                                <LucideComponent className="h-6 w-6" />
                            ) : (
                                <p className="text-2xl">
                                    {icon.value}
                                </p>
                            )}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}