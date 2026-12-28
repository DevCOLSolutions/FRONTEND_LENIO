import { sendsThroughServer, uploadToStorage } from "@/hooks/repository/use-file-upload"
import { apiClient } from "@/lib/api"
import type { QualityVersionFile } from "@/types/quality"
import { useActiveWorkspaceId } from "./use-quality"

/** Pone un archivo en el formulario. Uno pesado se sube antes, directo al almacenamiento. */
export async function appendQualityFile(form: FormData, file: File) {
    if (sendsThroughServer(file)) {
        form.append("File", file)
        return
    }
    const { filePublicId, storageKey } = await uploadToStorage({ file })
    form.append("FilePublicId", filePublicId)
    form.append("StorageKey", storageKey)
    form.append("FileName", file.name)
    if (file.type) form.append("ContentType", file.type)
}

/** Abre en otra pestaña el archivo de esa ruta. La pestaña se crea antes de preguntar para que el navegador no la bloquee. */
export function useOpenQualityFile() {
    const workspaceId = useActiveWorkspaceId()
    return async (path: string) => {
        const tab = window.open("", "_blank")
        try {
            const file = await apiClient.get<QualityVersionFile>(path, { workspaceId, params: { inline: true } })
            if (tab) {
                tab.opener = null
                tab.location.href = file.url
            } else {
                window.location.assign(file.url)
            }
        } catch (error) {
            tab?.close()
            throw error
        }
    }
}
