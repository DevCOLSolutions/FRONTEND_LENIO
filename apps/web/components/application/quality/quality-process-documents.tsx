"use client"

import { useRef, useState } from "react"
import { FolderOpen, Layers, Pencil, Plus, Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { RepositoryPickerDialog } from "@/components/application/classes/details/homeworks/repository-picker-dialog"
import { useQualityDocuments } from "@/hooks/quality/use-quality-documents"
import { usePreviewNode } from "@/hooks/repository/use-preview-node"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { accessNote, toRepoNode } from "@/lib/quality-documents"
import { RepoIcon } from "@/lib/repositorio-icons"
import { displayName } from "@/lib/repository/file-kind"
import { QualityDocumentDialog, type DocumentDialogTarget } from "./quality-document-dialog"
import { QualityDocumentStatus } from "./quality-document-status"
import { QualityVersionsDialog } from "./quality-versions-dialog"

/** Los documentos de un proceso: los que son suyos y los que comparte con otros. */
export function QualityProcessDocuments({ processId, canEdit = false, showAccess = false }: { processId: string; canEdit?: boolean; showAccess?: boolean }) {
    const documents = useQualityDocuments(processId)
    const preview = usePreviewNode()
    const fileInput = useRef<HTMLInputElement>(null)
    const [picking, setPicking] = useState(false)
    const [versionsOf, setVersionsOf] = useState<{ nodeId: string; name: string } | null>(null)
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

            {documents.isError ? (
                <ErrorState description={getApiErrorMessage(documents.error)} onRetry={() => documents.refetch()} />
            ) : documents.isLoading ? (
                <Skeleton className="h-16 w-full rounded-lg" />
            ) : documents.data?.length ? (
                <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                    {documents.data.map((document) => {
                        const node = toRepoNode(document)
                        const main = document.processes.find((p) => p.isMain)
                        const isOwn = main?.publicId === processId
                        return (
                            <li key={document.nodeId} className="flex items-center gap-2 pr-2">
                                <button
                                    type="button"
                                    onClick={() => preview(node)}
                                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-muted/40"
                                >
                                    <RepoIcon type={node.type} file={node} size={24} />
                                    <span className="min-w-0 flex-1 space-y-1">
                                        <span className="block text-sm font-medium break-words text-foreground">{[document.code, displayName(node)].filter(Boolean).join(" · ")}</span>
                                        {showAccess && <QualityDocumentStatus document={document} />}
                                        <span className="block text-xs break-words text-muted-foreground">
                                            {[
                                                !showAccess && `Versión ${document.currentVersion}`,
                                                document.currentSinceUtc ? `Vigente desde ${formatDate(document.currentSinceUtc)}` : formatDate(document.modifiedAtUtc),
                                                !isOwn && (main ? `Relacionado, es de ${main.name}` : "Relacionado"),
                                                showAccess && accessNote(document),
                                            ]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </span>
                                    </span>
                                </button>
                                {showAccess && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Versiones y aprobación de ${document.name}`}
                                        title="Versiones y aprobación"
                                        onClick={() => setVersionsOf({ nodeId: document.nodeId, name: document.name })}
                                    >
                                        <Layers className="size-4" />
                                    </Button>
                                )}
                                {canEdit && (
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Cambiar los procesos de ${document.name}`}
                                        title="Cambiar procesos"
                                        onClick={() => setTarget({ node })}
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                )}
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <p className="text-sm text-muted-foreground">Aún no tenemos documentos en este proceso.</p>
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
            {versionsOf && <QualityVersionsDialog {...versionsOf} canEdit={canEdit} onClose={() => setVersionsOf(null)} />}
            {target && <QualityDocumentDialog target={target} processId={processId} onClose={() => setTarget(null)} />}
        </div>
    )
}
