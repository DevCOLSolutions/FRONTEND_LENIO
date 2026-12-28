"use client"

import { useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ChevronRight, FolderOpen, Landmark, Plus, Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { RepositoryPickerDialog } from "@/components/application/classes/details/homeworks/repository-picker-dialog"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useQualityDocuments } from "@/hooks/quality/use-quality-documents"
import { useQualityExternalDocuments } from "@/hooks/quality/use-quality-external"
import { usePreviewNode } from "@/hooks/repository/use-preview-node"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { accessNote, toRepoNode } from "@/lib/quality-documents"
import { documentOrigin, processesBelow } from "@/lib/quality-profile"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import type { QualityDocumentProcess } from "@/types/quality"
import { QualityExternalCreateDialog } from "./external/quality-external-create-dialog"
import { QualityExternalRow } from "./external/quality-external-row"
import { QualityDocumentDialog, type DocumentDialogTarget } from "./quality-document-dialog"
import { QualityDocumentStatus } from "./quality-document-status"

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
                    {ownFirst(documents.data).map((document) => {
                        const node = toRepoNode(document)
                        const content = (
                            <>
                                <RepoIcon type={node.type} file={node} size={24} />
                                <span className="min-w-0 flex-1 space-y-1">
                                    <span className="block text-sm font-medium break-words text-foreground">
                                        {[document.code, displayName(node)].filter(Boolean).join(" · ")}
                                    </span>
                                    {document.takesPart && <QualityDocumentStatus document={document} />}
                                    <span className="block text-xs break-words text-muted-foreground">
                                        {[
                                            !document.takesPart && `Versión ${document.currentVersion}`,
                                            document.currentSinceUtc ? `Vigente desde ${formatDate(document.currentSinceUtc)}` : formatDate(document.modifiedAtUtc),
                                            originOf(document),
                                            document.takesPart && accessNote(document),
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </span>
                                </span>
                            </>
                        )
                        return (
                            <li key={document.nodeId}>
                                {document.takesPart ? (
                                    <Link href={pageOf(document.nodeId)} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                                        {content}
                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                    </Link>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => preview(node)}
                                        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
                                    >
                                        {content}
                                    </button>
                                )}
                            </li>
                        )
                    })}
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
