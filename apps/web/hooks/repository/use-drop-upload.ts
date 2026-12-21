import { useCallback, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { runUploads } from "@/lib/upload-runner"
import { notify } from "@/store/alert-store"
import { useRepositoryNodeDetail, useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"

const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files")

/**
 * Permite soltar archivos del sistema sobre un área para subirlos a `parentId`.
 * Devuelve `dragProps` (para esparcir en el contenedor) e `isDragOver` (para mostrar el aviso).
 */
export function useDropUpload(parentId: string | null) {
    const queryClient = useQueryClient()
    const { data: storage } = useRepositoryStorage()
    const { data: parentNode } = useRepositoryNodeDetail(parentId)
    const [isDragOver, setIsDragOver] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    // dragenter/dragleave se disparan también al cruzar los hijos: se cuenta la profundidad para no parpadear
    const depth = useRef(0)

    const onDragEnter = useCallback((e: React.DragEvent) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        depth.current += 1
        setIsDragOver(true)
    }, [])

    const onDragOver = useCallback((e: React.DragEvent) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        e.dataTransfer.dropEffect = "copy"
    }, [])

    const onDragLeave = useCallback((e: React.DragEvent) => {
        if (!hasFiles(e)) return
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setIsDragOver(false)
    }, [])

    const onDrop = useCallback(
        async (e: React.DragEvent) => {
            if (!hasFiles(e)) return
            e.preventDefault()
            depth.current = 0
            setIsDragOver(false)

            // Las carpetas llegan como entradas vacías (sin tamaño ni tipo): solo se suben archivos
            const files = Array.from(e.dataTransfer.files).filter((f) => f.size > 0 || f.type !== "")
            if (files.length === 0) return

            const totalBytes = files.reduce((acc, f) => acc + f.size, 0)
            if (storage && storage.usedBytes + totalBytes > storage.maxBytes) {
                notify.error("Límite de almacenamiento", `Los archivos exceden el espacio disponible (${formatBytes(storage.maxBytes - storage.usedBytes)} libres).`)
                return
            }

            // De uno en uno, en segundo plano, con el avance en un aviso abajo al centro
            setIsUploading(true)
            await runUploads(files, parentId, queryClient, parentNode ? { name: parentNode.name, paletteId: parentNode.paletteId, color: parentNode.color } : null).finally(() => setIsUploading(false))
        },
        [parentId, parentNode, storage, queryClient]
    )

    return {
        isDragOver,
        isUploading,
        dragProps: { onDragEnter, onDragOver, onDragLeave, onDrop },
    }
}
