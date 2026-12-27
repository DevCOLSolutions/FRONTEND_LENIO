"use client"

import { ShieldCheck } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenuItem } from "@workspace/ui/components/dropdown-menu"
import { QualityDocumentDialog } from "@/components/application/quality/quality-document-dialog"
import { useCanTagInQuality, useQualityDocument } from "@/hooks/quality/use-quality-documents"
import { useModalStore } from "@/store/modal-store"
import type { RepoNode } from "@/types/RepoNode"

/** Opción del menú de un archivo para ponerlo en procesos de Quality. Solo la ve quien los administra. */
export function QualityMenuItem({ node }: { node: RepoNode }) {
    const open = useModalStore((s) => s.open)
    const canTag = useCanTagInQuality()
    if (!canTag || node.type === "folder") return null
    return (
        <DropdownMenuItem onClick={() => open("quality-document", { node })}>
            <ShieldCheck />
            Procesos de Quality
        </DropdownMenuItem>
    )
}

/** En el panel de detalles, los procesos donde aparece el archivo. */
export function QualityTags({ node }: { node: RepoNode }) {
    const open = useModalStore((s) => s.open)
    const canTag = useCanTagInQuality()
    const { data } = useQualityDocument(node.type === "folder" ? undefined : node.publicId || node.id)
    const processes = data?.document?.processes ?? []
    const canChange = canTag && Boolean(data?.canEdit)
    if (processes.length === 0 && !canChange) return null
    return (
        <section className="space-y-2 border-t p-4">
            <h3 className="text-sm text-muted-foreground">Lenio Quality</h3>
            {processes.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                    {processes.map((process) => (
                        <li key={process.publicId}>
                            <Badge variant={process.isMain ? "default" : "secondary"} title={process.isMain ? "Proceso principal" : "Proceso relacionado"}>
                                {process.name}
                            </Badge>
                        </li>
                    ))}
                </ul>
            )}
            {canChange && (
                <Button variant="outline" size="sm" onClick={() => open("quality-document", { node })}>
                    {processes.length > 0 ? "Cambiar procesos" : "Guardar en un proceso"}
                </Button>
            )}
        </section>
    )
}

/** El diálogo de procesos cuando se abre desde el repositorio. */
export function QualityDocumentModal() {
    const node = useModalStore((s) => s.data.node)
    const close = useModalStore((s) => s.close)
    if (!node) return null
    return <QualityDocumentDialog target={{ node: { id: node.publicId || node.id, name: node.name, isVisibleToAll: node.isVisibleToAll } }} onClose={close} fromRepository />
}
