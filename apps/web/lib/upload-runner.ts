import type { QueryClient } from "@tanstack/react-query"
import { refreshAfterUpload, uploadOneFile } from "@/hooks/repository/use-file-upload"
import { uploadNotices, type NoticeFolder } from "@/lib/repository-notices"
import { notify } from "@/store/alert-store"

let runCounter = 0

/**
 * Sube archivos en segundo plano, uno tras otro, mostrando el avance en un aviso abajo al centro.
 * No depende de ningún componente: sigue aunque se cierre el modal que lo pidió.
 * `destination` es la carpeta donde quedan (para nombrarla en los avisos); sin ella se dice «tu repositorio».
 */
export async function runUploads(files: File[], parentId: string | null, queryClient: QueryClient, destination?: NoticeFolder | null): Promise<void> {
    if (files.length === 0) return
    const alertId = `upload-${Date.now()}-${runCounter++}`
    const total = files.reduce((sum, f) => sum + f.size, 0) || 1
    const failed: File[] = []
    let sentBefore = 0

    notify.progress(alertId, uploadNotices.progressTitle(destination, files.length, 1), files[0]!.name, 0)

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
                        title: uploadNotices.progressTitle(destination, files.length, i + 1),
                        description: file.name,
                    })
                },
            })
        } catch {
            failed.push(file)
        }
        sentBefore += file.size
    }

    notify.dismiss(alertId)
    refreshAfterUpload(queryClient)

    const okFiles = files.filter((f) => !failed.includes(f))
    if (okFiles.length > 0 && failed.length === 0) {
        uploadNotices.done(okFiles, destination)
        return
    }
    if (okFiles.length > 0) uploadNotices.done(okFiles, destination)
    uploadNotices.failed(failed, okFiles.length, () => void runUploads(failed, parentId, queryClient, destination))
}
