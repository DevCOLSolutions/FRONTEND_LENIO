import type { QueryClient } from "@tanstack/react-query"
import { refreshAfterUpload, uploadOneFile } from "@/hooks/repository/use-file-upload"
import { notify } from "@/store/alert-store"

let runCounter = 0

/**
 * Sube archivos en segundo plano, uno tras otro, mostrando el avance en un aviso abajo al centro.
 * No depende de ningún componente: sigue aunque se cierre el modal que lo pidió.
 */
export async function runUploads(files: File[], parentId: string | null, queryClient: QueryClient): Promise<void> {
    if (files.length === 0) return
    const alertId = `upload-${Date.now()}-${runCounter++}`
    const total = files.reduce((sum, f) => sum + f.size, 0) || 1
    const failed: { file: File; message: string }[] = []
    let sentBefore = 0

    notify.progress(alertId, files.length === 1 ? "Subiendo 1 archivo" : `Subiendo 1 de ${files.length} archivos`, files[0]!.name, 0)

    for (let i = 0; i < files.length; i++) {
        const file = files[i]!
        try {
            await uploadOneFile({
                file,
                parentId,
                onProgress: (percent) => {
                    const sent = sentBefore + (file.size * percent) / 100
                    notify.update(alertId, {
                        progress: Math.round((sent / total) * 100),
                        title: files.length === 1 ? "Subiendo 1 archivo" : `Subiendo ${i + 1} de ${files.length} archivos`,
                        description: file.name,
                    })
                },
            })
        } catch (err) {
            failed.push({ file, message: err instanceof Error ? err.message : "No se pudo subir el archivo." })
        }
        sentBefore += file.size
    }

    notify.dismiss(alertId)
    refreshAfterUpload(queryClient)

    const okCount = files.length - failed.length
    if (failed.length === 0) {
        notify.success(okCount === 1 ? "Archivo subido" : "Archivos subidos", okCount === 1 ? files[0]!.name : `Se subieron ${okCount} archivos.`)
        return
    }
    const names = failed.map((f) => f.file.name).join(", ")
    notify.error(
        failed.length === 1 ? "No se pudo subir un archivo" : `No se pudieron subir ${failed.length} archivos`,
        okCount > 0 ? `Se subieron ${okCount}. Faltan: ${names}. ${failed[0]!.message}` : `${names}. ${failed[0]!.message}`,
        {
            duration: 0,
            action: {
                label: "Reintentar",
                onClick: () =>
                    void runUploads(
                        failed.map((f) => f.file),
                        parentId,
                        queryClient
                    ),
            },
        }
    )
}
