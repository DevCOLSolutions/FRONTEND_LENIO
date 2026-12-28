"use client"

import { ExternalLink } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { editionFilePath } from "@/hooks/quality/use-quality-external"
import { useOpenQualityFile } from "@/hooks/quality/use-quality-files"
import { getApiErrorMessage } from "@/lib/api/translator"

interface OpenProps {
    documentId: string
    editionId: string
    officialUrl: string | null
    hasFile: boolean
}

/** Cómo consultar una edición: su enlace oficial, el archivo guardado o los dos. */
export function QualityExternalOpen({ documentId, editionId, officialUrl, hasFile }: OpenProps) {
    const open = useOpenQualityFile()

    const handleOpen = async () => {
        try {
            await open(editionFilePath(documentId, editionId))
        } catch (err) {
            sileo.error({ title: "No pudimos abrir el archivo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <>
            {officialUrl && (
                <Button variant="outline" size="sm" asChild>
                    <a href={officialUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="size-4" />
                        Enlace oficial
                    </a>
                </Button>
            )}
            {hasFile && (
                <Button variant="outline" size="sm" onClick={handleOpen}>
                    Abrir archivo
                </Button>
            )}
        </>
    )
}
