"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2, Upload } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useSubmitQualityVersion } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityDocument, QualityDocumentVersion } from "@/types/quality"

/** Pide la aprobación de un borrador, de una versión nueva o de una que devolvieron. */
export function QualityVersionSubmit({ document, returned }: { document: QualityDocument; returned?: QualityDocumentVersion }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const isNewVersion = document.currentVersion !== null
    const isLab = document.type === "Document"
    const [file, setFile] = useState<File>()
    const [changes, setChanges] = useState(returned?.changeSummary ?? "")
    const fileInput = useRef<HTMLInputElement>(null)
    const submit = useSubmitQualityVersion()
    const needsFile = isNewVersion && !returned && !isLab

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await submit.mutateAsync({ nodeId: document.nodeId, changes: changes.trim(), file })
            sileo.success({
                title: "Pedimos la aprobación",
                description: isNewVersion ? "Mientras la revisan, sigue vigente la versión actual." : "La verás en «Por aprobar».",
            })
        } catch (err) {
            sileo.error({ title: "No pudimos pedir la aprobación", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-border p-4">
            <h3 className="text-sm font-medium text-foreground">
                {returned ? `Corregir la versión ${returned.number}` : isNewVersion ? `Preparar la versión ${document.currentVersion! + 1}` : "Pedir la primera aprobación"}
            </h3>
            {returned?.returnReason && (
                <p className="text-sm break-words text-foreground">
                    {returned.decidedBy?.name ?? "Quien revisó"} pidió: {returned.returnReason}
                </p>
            )}

            {isLab ? (
                <p className="text-sm text-muted-foreground">
                    Enviaremos lo último que guardaste.{" "}
                    <Link href={`/w/${nanoId}/lab/${document.documentTemplateId}`} className="text-foreground underline underline-offset-4">
                        Editar en Lenio Lab
                    </Link>
                </p>
            ) : (
                <div className="space-y-2">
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
                    <p className="text-xs break-words text-muted-foreground">
                        {file ? file.name : needsFile ? "Sube el archivo de la versión nueva." : "Si no subes otro, enviamos el archivo que ya está."}
                    </p>
                </div>
            )}

            <Field>
                <FieldLabel htmlFor="quality-version-changes">{isNewVersion ? "Qué cambió" : "Nota para quien revisa"}</FieldLabel>
                <Textarea id="quality-version-changes" value={changes} maxLength={500} required={isNewVersion} onChange={(e) => setChanges(e.target.value)} />
                <FieldDescription className="text-xs">{isNewVersion ? "Queda en el historial." : "Es opcional."}</FieldDescription>
            </Field>

            <Button type="submit" size="sm" disabled={submit.isPending || (needsFile && !file) || (isNewVersion && !changes.trim())}>
                {submit.isPending && <Loader2 className="size-4 animate-spin" />}
                Pedir aprobación
            </Button>
        </form>
    )
}
