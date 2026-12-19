import { ClipboardList } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import { RepoIcon } from "@/lib/repositorio-icons"
import { TRASH_KIND_META } from "@/lib/trash"
import type { TrashItem } from "@/types/trash"
import { WorkspaceIcon } from "../../workspace/workspace-icons"

/** El ícono de un elemento de la papelera: la clase con su color e ícono, el archivo según su tipo, el año con su calendario. */
export function TrashItemIcon({ item }: { item: TrashItem }) {
    if (item.kind === "repositoryNode") {
        // Sin el tipo del servidor, un nombre con punto se trata como archivo y uno sin punto como carpeta.
        const kind = item.nodeType?.toLowerCase()
        const type = kind === "note" || kind === "format" ? kind : (kind ? kind === "folder" : !item.name.includes(".")) ? "folder" : "document"
        return (
            <span className="flex size-9 shrink-0 items-center justify-center">
                <RepoIcon
                    type={type}
                    paletteId={item.paletteId ?? undefined}
                    color={item.colorHex}
                    size={26}
                    file={{ name: item.name, mimeType: item.mimeType ?? undefined, extension: item.extension ?? undefined, origin: item.origin === "lenio" || item.origin === "upload" ? item.origin : undefined }}
                />
            </span>
        )
    }

    if (item.kind === "class" || item.kind === "classAssignment") {
        const color = lenioPalette.find((c) => c.id === item.paletteId || c.hex === item.colorHex)
        const bg = color?.hex ?? item.colorHex ?? undefined
        return (
            <span
                className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", !bg && "bg-muted text-muted-foreground")}
                style={bg ? { backgroundColor: bg, color: color?.text ?? "#fff" } : undefined}
            >
                {item.kind === "class" ? <WorkspaceIcon iconId={item.iconId ?? undefined} size={18} /> : <ClipboardList className="size-[18px]" />}
            </span>
        )
    }

    const Icon = TRASH_KIND_META[item.kind].icon
    return (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-[18px]" />
        </span>
    )
}
