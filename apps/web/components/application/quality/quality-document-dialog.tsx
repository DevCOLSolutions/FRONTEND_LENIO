"use client"

import { useMemo, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Switch } from "@workspace/ui/components/switch"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useQualityDocument, useSaveQualityDocument, useUploadQualityDocuments } from "@/hooks/quality/use-quality-documents"
import { getApiErrorMessage } from "@/lib/api/translator"
import { initialPlacement, processOptions } from "@/lib/quality-documents"
import type { QualityDocument, QualityProcess } from "@/types/quality"
import { QualityDocumentRemove } from "./quality-document-remove"

/** Archivos nuevos por subir, o uno que ya está en el repositorio. */
export type DocumentDialogTarget = { files: File[] } | { node: { id: string; name: string; isVisibleToAll?: boolean } }

interface DialogProps {
    target: DocumentDialogTarget
    /** Proceso desde el que se abrió, si fue desde Quality. */
    processId?: string
    onClose: () => void
}

/** Dónde aparece un documento: su proceso principal, los relacionados y quién lo ve. */
export function QualityDocumentDialog({ target, processId, onClose }: DialogProps) {
    const node = "node" in target ? target.node : undefined
    const processes = useQualityProcesses(false)
    const state = useQualityDocument(node?.id)
    const [removing, setRemoving] = useState(false)
    const error = processes.error ?? state.error
    const isReady = processes.data && (!node || state.data)
    const title = node ? node.name : "files" in target && target.files.length === 1 ? target.files[0]!.name : `${"files" in target ? target.files.length : 0} archivos`

    if (removing && node) return <QualityDocumentRemove nodeId={node.id} name={node.name} onCancel={() => setRemoving(false)} onRemoved={onClose} />

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{state.data?.document ? "Procesos del documento" : "Guardar en Lenio Quality"}</DialogTitle>
                    <DialogDescription className="break-words">{title}</DialogDescription>
                </DialogHeader>
                {error ? (
                    <ErrorState description={getApiErrorMessage(error)} />
                ) : !isReady ? (
                    <Skeleton className="h-64 w-full rounded-lg" />
                ) : node && !state.data?.canEdit ? (
                    <p className="text-sm text-muted-foreground">
                        Solo quien creó este archivo o un administrador del espacio puede volverlo un documento del colegio.
                    </p>
                ) : (
                    <DocumentForm
                        target={target}
                        processId={processId}
                        processes={processes.data!}
                        document={state.data?.document ?? null}
                        onRemove={() => setRemoving(true)}
                        onClose={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    )
}

interface FormProps extends DialogProps {
    processes: QualityProcess[]
    document: QualityDocument | null
    onRemove: () => void
}

function DocumentForm({ target, processId, processes, document, onRemove, onClose }: FormProps) {
    const groups = useMemo(() => processOptions(processes, document?.processes), [processes, document])
    const initial = initialPlacement(document?.processes ?? [], processId)
    const [main, setMain] = useState(initial.main)
    const [related, setRelated] = useState(initial.related)
    const [visible, setVisible] = useState(document?.isVisibleToMembers ?? ("node" in target ? (target.node.isVisibleToAll ?? false) : false))
    const [code, setCode] = useState(document?.code ?? "")
    const hasCode = "node" in target || target.files.length === 1
    const uploaded = useRef(new Map<File, string>())
    const save = useSaveQualityDocument()
    const upload = useUploadQualityDocuments()
    const isPending = save.isPending || upload.isPending

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const data = { mainProcessId: main, relatedProcessIds: related.filter((id) => id !== main), visibleToMembers: visible, code: hasCode ? code.trim() || null : null }
        try {
            if ("node" in target) await save.mutateAsync({ nodeId: target.node.id, data })
            else await upload.mutateAsync({ files: target.files, uploaded: uploaded.current, data })
            sileo.success({ title: document ? "Guardamos los cambios" : "Guardamos en Lenio Quality" })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Field>
                <FieldLabel htmlFor="quality-document-main">Proceso principal</FieldLabel>
                <Select value={main} onValueChange={setMain}>
                    <SelectTrigger id="quality-document-main">
                        <SelectValue placeholder="Elige un proceso" />
                    </SelectTrigger>
                    <SelectContent>
                        {groups.map((group) => (
                            <SelectGroup key={group.label}>
                                <SelectLabel>{group.label}</SelectLabel>
                                {group.options.map((option) => (
                                    <SelectItem key={option.publicId} value={option.publicId}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        ))}
                    </SelectContent>
                </Select>
            </Field>

            {hasCode && (
                <Field>
                    <FieldLabel htmlFor="quality-document-code">Código</FieldLabel>
                    <Input id="quality-document-code" value={code} maxLength={20} placeholder="Por ejemplo, ACA-01" onChange={(e) => setCode(e.target.value)} />
                    <FieldDescription className="text-xs">Es opcional y no se repite entre documentos.</FieldDescription>
                </Field>
            )}

            <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-foreground">También aparece en</legend>
                <div className="max-h-48 space-y-3 overflow-y-auto rounded-lg border border-border p-3">
                    {groups.map((group) => (
                        <div key={group.label} className="space-y-1.5">
                            <p className="text-xs text-muted-foreground">{group.label}</p>
                            {group.options
                                .filter((option) => option.publicId !== main)
                                .map((option) => (
                                    <label key={option.publicId} className="flex cursor-pointer items-start gap-2 text-sm text-foreground">
                                        <Checkbox
                                            className="mt-0.5"
                                            checked={related.includes(option.publicId)}
                                            onCheckedChange={(on) =>
                                                setRelated(on === true ? [...related, option.publicId] : related.filter((id) => id !== option.publicId))
                                            }
                                        />
                                        <span className="min-w-0 break-words">{option.label}</span>
                                    </label>
                                ))}
                        </div>
                    ))}
                </div>
                <p className="text-xs text-muted-foreground">Es el mismo archivo en todos: no creamos copias.</p>
            </fieldset>

            <Field orientation="horizontal">
                <div className="space-y-1">
                    <FieldLabel htmlFor="quality-document-visible">Lo ven todos los miembros</FieldLabel>
                    <FieldDescription className="text-xs">
                        {document?.currentVersion
                            ? "También en el repositorio. En Quality lo encuentran en los procesos que ellos pueden ver."
                            : "A partir de su aprobación, aquí y en el repositorio."}
                    </FieldDescription>
                </div>
                <Switch id="quality-document-visible" checked={visible} onCheckedChange={setVisible} />
            </Field>

            {!document && (
                <p className="text-xs text-muted-foreground">
                    {"files" in target && "Lo guardamos en el repositorio, en la carpeta de su proceso principal. "}
                    Será un documento del colegio: quien administra la calidad podrá abrirlo, y nadie podrá eliminarlo mientras esté aquí.
                </p>
            )}

            <DialogFooter>
                {document && document.currentVersion === null && (
                    <Button type="button" variant="ghost" className="sm:mr-auto" onClick={onRemove} disabled={isPending}>
                        Quitar de Quality
                    </Button>
                )}
                <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={isPending || !main}>
                    {isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar
                </Button>
            </DialogFooter>
        </form>
    )
}
