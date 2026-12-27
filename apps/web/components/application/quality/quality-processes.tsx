"use client"

import { useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityProcesses, useQualityStatus } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { buildQualityTree } from "@/lib/quality"
import { QualityProcessDetail } from "./quality-process-detail"
import { QualityProcessDialog, type ProcessDialogTarget } from "./quality-process-dialog"
import { QualityProcessTree } from "./quality-process-tree"
import { QualitySplit } from "./quality-split"

/** El mapa de procesos de quien administra: a la izquierda el árbol y a la derecha el proceso elegido. */
export function QualityProcesses() {
    const canEdit = useQualityStatus().data?.status === "Active"
    const [showRetired, setShowRetired] = useState(false)
    // El proceso elegido va en la dirección: al volver de un documento sigue abierto
    const selectedId = useSearchParams().get("process") ?? undefined
    const router = useRouter()
    const pathname = usePathname()
    const select = (publicId: string) => router.replace(`${pathname}?process=${publicId}`, { scroll: false })
    const [dialog, setDialog] = useState<ProcessDialogTarget | null>(null)
    const processes = useQualityProcesses(showRetired)
    const tree = useMemo(() => buildQualityTree(processes.data ?? []), [processes.data])
    const selected = processes.data?.find((p) => p.publicId === selectedId)

    const newGroup = canEdit && (
        <Button onClick={() => setDialog({ parent: null })}>
            <Plus className="size-4" />
            Nuevo grupo
        </Button>
    )

    return (
        <ListPageTemplate
            title="Mapa de procesos"
            description="Los procesos de tu institución, quién responde por cada uno y sus documentos."
            maxWidth="7xl"
            actions={
                <>
                    <Button variant="ghost" aria-pressed={showRetired} onClick={() => setShowRetired((v) => !v)}>
                        {showRetired ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        {showRetired ? "Ocultar retirados" : "Ver retirados"}
                    </Button>
                    {newGroup}
                </>
            }
        >
            {processes.isError ? (
                <ErrorState description={getApiErrorMessage(processes.error)} onRetry={() => processes.refetch()} />
            ) : processes.isLoading ? (
                <Skeleton className="h-96 w-full rounded-lg" />
            ) : tree.length === 0 ? (
                <EmptyState title="Aún no tienes procesos" description="Crea un grupo, por ejemplo «Procesos misionales», y agrega sus procesos dentro." action={newGroup} />
            ) : (
                <QualitySplit
                    selectedId={selected?.publicId}
                    tree={<QualityProcessTree nodes={tree} selectedId={selected?.publicId} onSelect={select} />}
                >
                    {selected ? (
                        <QualityProcessDetail
                            key={selected.publicId}
                            process={selected}
                            canEdit={canEdit}
                            onEdit={() => setDialog({ process: selected })}
                            onAddChild={() => setDialog({ parent: selected })}
                        />
                    ) : (
                        <EmptyState title="Elige un proceso" description="Aquí verás su objetivo, su responsable y sus documentos." />
                    )}
                </QualitySplit>
            )}
            {dialog && <QualityProcessDialog target={dialog} onClose={() => setDialog(null)} />}
        </ListPageTemplate>
    )
}
