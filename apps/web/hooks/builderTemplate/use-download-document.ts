"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { documentApi } from "@/lib/builderTemplate/document-api"
import { lenioFileName } from "@/lib/repository/file-kind"

/** Carácter que un nombre de archivo no puede llevar en Windows, macOS o Linux. */
const INVALID_FILE_CHARS = /[\\/:*?"<>|\u0000-\u001f]/g

/** Descarga un documento de Lenio Lab como archivo `.lenio` (un JSON). */
export function useDownloadDocument() {
    const [downloadingId, setDownloadingId] = useState<string | null>(null)

    const download = async (templateId: string, name: string): Promise<void> => {
        setDownloadingId(templateId)
        try {
            const content = await documentApi.download(templateId)
            const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" })
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = lenioFileName(name.replace(INVALID_FILE_CHARS, "").trim())
            document.body.appendChild(link)
            link.click()
            link.remove()
            URL.revokeObjectURL(url)
        } catch {
            sileo.error({ title: "No se pudo descargar el documento", description: "Intenta nuevamente." })
        } finally {
            setDownloadingId(null)
        }
    }

    return { download, downloadingId }
}
