import { useCallback, useRef, useState } from "react"
import { sileo } from "sileo"
import { useFileUpload } from "@/hooks/repository/use-file-upload"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"

const hasFiles = (e: React.DragEvent) => Array.from(e.dataTransfer.types).includes("Files")

/**
 * Permite soltar archivos del sistema sobre un área para subirlos a `parentId`.
 * Devuelve `dragProps` (para esparcir en el contenedor) e `isDragOver` (para mostrar el aviso).
 */
export function useDropUpload(parentId: string | null) {
    const upload = useFileUpload()
    const { data: storage } = useRepositoryStorage()
    const [isDragOver, setIsDragOver] = useState(false)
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
                sileo.error({
                    title: "Límite de almacenamiento",
                    description: `Los archivos exceden el espacio disponible (${formatBytes(storage.maxBytes - storage.usedBytes)} libres).`,
                })
                return
            }

            // De uno en uno: el hook avisa el resultado de cada archivo
            for (const file of files) {
                try {
                    await upload.mutateAsync({ file, parentId })
                } catch {
                    // el hook ya muestra el error; se continúa con el siguiente
                }
            }
        },
        [parentId, storage, upload]
    )

    return {
        isDragOver,
        isUploading: upload.isPending,
        dragProps: { onDragEnter, onDragOver, onDragLeave, onDrop },
    }
}
