"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { versionFilePath } from "@/hooks/quality/use-quality-approvals"
import { useOpenQualityFile } from "@/hooks/quality/use-quality-files"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityDocument, QualityDocumentVersion } from "@/types/quality"

/** Abre el archivo de esa versión, aunque ya no rija. Lo de Lenio Lab se abre en Lab. */
export function QualityVersionOpen({ document, version }: { document: QualityDocument; version: QualityDocumentVersion }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const open = useOpenQualityFile()

    const handleOpen = async () => {
        try {
            await open(versionFilePath(document.nodeId, version.publicId))
        } catch (err) {
            sileo.error({ title: "No pudimos abrir esta versión", description: getApiErrorMessage(err) })
        }
    }

    return version.hasFile ? (
        <Button variant="outline" size="sm" onClick={handleOpen} aria-label={`Abrir la versión ${version.number}`}>
            Abrir
        </Button>
    ) : (
        <Button variant="outline" size="sm" asChild>
            <Link href={`/w/${nanoId}/lab/${document.documentTemplateId}`}>Ver en Lab</Link>
        </Button>
    )
}
