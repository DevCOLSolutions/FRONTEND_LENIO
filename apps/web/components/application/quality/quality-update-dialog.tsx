"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2, Upload } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useSubmitQualityVersion } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import { CHANGE_KIND_LABEL } from "@/lib/quality-versions"
import type { QualityDocumentVersions } from "@/types/quality"
import { QualityChoice } from "./quality-choice"

/** Actualiza un documento: el archivo, qué tan grande es el cambio y qué cambió. También pide la primera versión. */
export function QualityUpdateDialog({ data, onClose }: { data: QualityDocumentVersions; onClose: () => void }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { document, nextOptions } = data
    const returned = data.versions.find((v) => v.status === "Returned")
    const isFirst = document.currentVersion === null
    const isLab = document.type === "Document"
    const [file, setFile] = useState<File>()
    const [kind, setKind] = useState(returned?.changeKind ?? undefined)
    const [changes, setChanges] = useState(returned?.changeSummary ?? "")
    const fileInput = useRef<HTMLInputElement>(null)
    const submit = useSubmitQualityVersion()
    const needsFile = !isFirst && !returned && !isLab
    const next = isFirst ? nextOptions[0] : nextOptions.find((o) => o.changeKind === kind)
    const action = next?.needsApproval === false ? "Publicar" : "Pedir aprobación"

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!next) return
        try {
            await submit.mutateAsync({ nodeId: document.nodeId, changes: changes.trim(), kind: next.changeKind, file })
            sileo.success(
                next.needsApproval
                    ? { title: `Enviamos la versión ${next.number} a revisión`, description: isFirst ? "Los demás la verán cuando se apruebe." : `Mientras tanto sigue vigente la ${document.currentVersion}.` }
                    : { title: `La versión ${next.number} ya está vigente` }
            )
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos actualizar el documento", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !submit.isPending && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <DialogHeader>
                        <DialogTitle>{isFirst ? "Primera versión" : "Actualizar documento"}</DialogTitle>
                        <DialogDescription className="break-words">{document.name}</DialogDescription>
                    </DialogHeader>
                    {returned?.returnReason && (
                        <p className="rounded-lg border border-border p-3 text-sm break-words text-foreground">
                            {returned.decidedBy?.name ?? "Quien revisó"} pidió: {returned.returnReason}
                        </p>
                    )}

                    {isLab ? (
                        <p className="text-sm text-muted-foreground">
                            Usaremos lo último que guardaste.{" "}
                            <Link href={`/w/${nanoId}/lab/${document.documentTemplateId}`} className="text-foreground underline underline-offset-4">
                                Editar en Lenio Lab
                            </Link>
                        </p>
                    ) : (
                        <div className="flex items-center gap-3">
                            <input
                                ref={fileInput}
                                type="file"
                                hidden
                                aria-label="Archivo de la versión"
                                onChange={(e) => {
                                    setFile(e.target.files?.[0])
                                    e.target.value = ""
                                }}
                            />
                            <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                                <Upload className="size-4" />
                                {file ? "Cambiar archivo" : "Subir archivo"}
                            </Button>
                            <p className="min-w-0 text-xs break-words text-muted-foreground">
                                {file ? file.name : needsFile ? "Elige el archivo nuevo." : "Si no subes otro, usamos el que ya está."}
                            </p>
                        </div>
                    )}

                    {!isFirst && (
                        <QualityChoice
                            label="¿Qué tan grande es el cambio?"
                            value={kind}
                            onChange={setKind}
                            options={nextOptions.flatMap((o) =>
                                o.changeKind ? [{ value: o.changeKind, title: CHANGE_KIND_LABEL[o.changeKind], description: o.meaning ?? "", detail: o.number }] : []
                            )}
                        />
                    )}

                    <Field>
                        <FieldLabel htmlFor="quality-version-changes">{isFirst ? "Nota (opcional)" : "Qué cambió"}</FieldLabel>
                        <Textarea id="quality-version-changes" value={changes} maxLength={500} required={!isFirst} onChange={(e) => setChanges(e.target.value)} />
                    </Field>

                    {next && (
                        <p aria-live="polite" className="rounded-lg bg-muted px-4 py-3 text-sm text-foreground">
                            {isFirst ? `Empieza en la versión ${next.number}` : `Versión ${document.currentVersion} → ${next.number}`}.{" "}
                            <span className="text-muted-foreground">{next.needsApproval ? "Alguien debe aprobarla antes de que rija." : "Empieza a regir de una vez."}</span>
                        </p>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={submit.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={submit.isPending || !next || (needsFile && !file) || (!isFirst && !changes.trim())}>
                            {submit.isPending && <Loader2 className="size-4 animate-spin" />}
                            {action}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
