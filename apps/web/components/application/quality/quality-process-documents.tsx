"use client"

import { useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { FolderOpen, Landmark, Plus, Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { RepositoryPickerDialog } from "@/components/application/classes/details/homeworks/repository-picker-dialog"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useQualityDocuments } from "@/hooks/quality/use-quality-documents"
import { useFillQualityFormat } from "@/hooks/quality/use-quality-forms"
import { useQualityRecordSummary } from "@/hooks/quality/use-quality-records"
import { useQualityExternalDocuments } from "@/hooks/quality/use-quality-external"
import { usePreviewNode } from "@/hooks/repository/use-preview-node"
import { getApiErrorMessage } from "@/lib/api/translator"
import { documentOrigin, processesBelow } from "@/lib/quality-profile"
import type { QualityDocumentProcess } from "@/types/quality"
import { QualityExternalCreateDialog } from "./external/quality-external-create-dialog"
import { QualityExternalRow } from "./external/quality-external-row"
import { QualityDocumentDialog, type DocumentDialogTarget } from "./quality-document-dialog"
import { QualityDocumentRow } from "./quality-document-row"

interface DocumentsProps {
    processId: string
    canEdit?: boolean
}

/**
 * Los documentos de un proceso: los suyos, los que comparte con otros y los de los niveles que contiene, cada uno con su
 * origen. Quien trabaja en un documento entra a su página; los demás abren la versión vigente.
 */
export function QualityProcessDocuments({ processId, canEdit = false }: DocumentsProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const pageOf = (nodeId: string) => `/w/${nanoId}/quality/documents/${nodeId}`
    const externalPageOf = (documentId: string) => `/w/${nanoId}/quality/external/${documentId}`
    const documents = useQualityDocuments(processId)
    const external = useQualityExternalDocuments(processId)
    const formats = useQualityRecordSummary(processId).data?.formats ?? []
    const { fill, isOpening } = useFillQualityFormat()
    const fillerOf = (nodeId: string) => {
        const format = formats.find((f) => f.nodeId === nodeId)
        return format && (() => !isOpening && fill(format))
    }
    const { data: processes } = useQualityProcesses(false)
    const below = useMemo(() => processesBelow(processes ?? [], processId), [processes, processId])
    const originOf = (document: { processes: QualityDocumentProcess[] }) => documentOrigin(document.processes, processId, below)
    // Primero lo propio
    const ownFirst = <T extends { processes: QualityDocumentProcess[] }>(list: T[]) => [...list.filter((d) => !originOf(d)), ...list.filter((d) => originOf(d))]
    const failed = [documents, external].find((q) => q.isError)
    const preview = usePreviewNode()
    const fileInput = useRef<HTMLInputElement>(null)
    const [picking, setPicking] = useState(false)
    const [addingExternal, setAddingExternal] = useState(false)
    const [target, setTarget] = useState<DocumentDialogTarget | null>(null)

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-foreground">Documentos</h3>
                {canEdit && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Plus className="size-4" />
                                Agregar documento
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                                <Upload />
                                Subir archivo
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setPicking(true)}>
                                <FolderOpen />
                                Elegir del repositorio
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setAddingExternal(true)}>
                                <Landmark />
                                Documento externo
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
            <input
                ref={fileInput}
                type="file"
                multiple
                hidden
                aria-label="Archivos para subir a Quality"
                onChange={(e) => {
                    const files = Array.from(e.target.files ?? [])
                    e.target.value = ""
                    if (files.length > 0) setTarget({ files })
                }}
            />

            {failed ? (
                <ErrorState description={getApiErrorMessage(failed.error)} onRetry={() => failed.refetch()} />
            ) : !documents.data || !external.data ? (
                <Skeleton className="h-16 w-full rounded-lg" />
            ) : documents.data.length + external.data.length > 0 ? (
                <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                    {ownFirst(documents.data).map((document) => (
                        <li key={document.nodeId}>
                            <QualityDocumentRow document={document} origin={originOf(document)} href={pageOf(document.nodeId)} onPreview={preview} onFill={fillerOf(document.nodeId)} />
                        </li>
                    ))}
                    {ownFirst(external.data).map((document) => (
                        <li key={document.publicId}>
                            <QualityExternalRow document={document} origin={originOf(document)} href={externalPageOf(document.publicId)} />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">Aún no tenemos documentos aquí.</p>
            )}

            <RepositoryPickerDialog
                open={picking}
                onOpenChange={setPicking}
                title="Elegir del repositorio"
                description="El archivo se queda donde está; aquí le ponemos sus procesos."
                actionLabel="Elegir"
                single
                includeLab
                onPick={([file]) => file && setTarget({ node: { id: file.id, name: file.nombre, isVisibleToAll: file.visibleParaTodos } })}
            />
            {addingExternal && <QualityExternalCreateDialog processId={processId} onClose={() => setAddingExternal(false)} onCreated={(id) => router.push(externalPageOf(id))} />}
            {target && <QualityDocumentDialog target={target} processId={processId} onClose={() => setTarget(null)} onAdded={(nodeId) => router.push(pageOf(nodeId))} />}
        </div>
    )
}
