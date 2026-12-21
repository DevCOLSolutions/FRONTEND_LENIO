import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { API_CONFIG } from "@/lib/config/api"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
  RepositoryNodeDto,
  PresignedUploadRequest,
  PresignedUploadResponse,
  CompleteUploadRequest,
  mapRepositoryNodeDtoToRepoNode,
} from "@/types/repository"
import { sileo } from "sileo"
import { useWorkspaceGuideStore } from "@/store/workspace-guide-store"

/** El servidor recibe directo hasta unos 28 MB por petición; desde 25 MB se usa la subida presignada. */
const DIRECT_UPLOAD_MAX_BYTES = 25 * 1024 * 1024

export interface UploadOptions {
  file: File
  parentId?: string | null
  isPublic?: boolean
  onProgress?: (percent: number) => void
  signal?: AbortSignal
}

/**
 * 1. Subida Directa con XMLHttpRequest para rastrear progreso exacto (0-100%)
 */
async function uploadDirectWithProgress({
  file,
  parentId,
  isPublic = false,
  onProgress,
}: UploadOptions): Promise<RepositoryNodeDto> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const url = `${API_CONFIG.BASE_URL}/repository/files/upload`

    xhr.open("POST", url, true)

    // Inyectar Headers de Autenticación y Multi-Tenancy
    const token = useAuthStore.getState().accessToken
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`)
    }

    let activeWorkspaceId: string | undefined
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/w\/([^\/]+)/)
      if (match && match[1]) {
        activeWorkspaceId = match[1]
      }
    }
    const ws = useWorkspaceStore.getState().active
    const wsId = activeWorkspaceId || ws?.publicId || ws?.nanoId || ws?.id
    if (wsId) {
      xhr.setRequestHeader("X-Workspace-Id", wsId)
    }

    // Progreso de Subida
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100)
        onProgress(percent)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = JSON.parse(xhr.responseText)
          const data = json && "data" in json ? json.data : json
          resolve(data)
        } catch {
          resolve({} as RepositoryNodeDto)
        }
      } else {
        try {
          const errJson = JSON.parse(xhr.responseText)
          reject(new Error(errJson?.message || `Error HTTP ${xhr.status}`))
        } catch {
          reject(new Error(`Error en la subida (HTTP ${xhr.status})`))
        }
      }
    }

    xhr.onerror = () => reject(new Error("Error de red durante la subida."))
    xhr.onabort = () => reject(new Error("Subida cancelada por el usuario."))

    const formData = new FormData()
    formData.append("file", file)
    if (parentId && parentId !== "null") {
      formData.append("parentId", parentId)
    }
    if (isPublic) {
      formData.append("isPublic", "true")
    }

    xhr.send(formData)
  })
}

/**
 * 2. Subida presignada al almacenamiento (para archivos pesados)
 */
async function uploadPresignedToR2({
  file,
  parentId,
  isPublic = false,
  onProgress,
}: UploadOptions): Promise<RepositoryNodeDto> {
  // Paso 1: Solicitar URL prefirmada al backend
  const presignedReq: PresignedUploadRequest = {
    fileName: file.name,
    contentType: file.type || "application/octet-stream",
    fileLength: file.size,
    parentPublicId: parentId || null,
    isPublic,
  }

  const presignedRes = await apiClient.post<
    PresignedUploadResponse | { data: PresignedUploadResponse }
  >("/repository/files/presigned-upload", presignedReq)

  const presigned: PresignedUploadResponse =
    presignedRes && "data" in presignedRes && (presignedRes as any).data
      ? (presignedRes as any).data
      : presignedRes

  if (!presigned?.uploadUrl) {
    throw new Error("No se pudo preparar la subida del archivo.")
  }

  // Paso 2: Subir el binario vía PUT con XMLHttpRequest
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", presigned.uploadUrl, true)
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream")

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100)
        onProgress(percent)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve()
      } else {
        reject(new Error(`No se pudo subir el archivo (${xhr.status})`))
      }
    }

    xhr.onerror = () => reject(new Error("Error de red durante la subida."))
    xhr.send(file)
  })

  // Paso 3: Confirmar y registrar la metadata en el backend
  const completeReq: CompleteUploadRequest = {
    filePublicId: presigned.filePublicId,
    storageKey: presigned.storageKey,
    fileName: file.name,
    sizeInBytes: file.size,
    contentType: file.type || "application/octet-stream",
    parentPublicId: parentId || null,
  }

  const completeRes = await apiClient.post<
    RepositoryNodeDto | { data: RepositoryNodeDto }
  >("/repository/files/complete-upload", completeReq)

  const dto: RepositoryNodeDto =
    completeRes && "data" in completeRes && (completeRes as any).data
      ? (completeRes as any).data
      : completeRes

  return dto
}

/** Sube un archivo (directo o presignado según su tamaño) y devuelve el nodo creado. No depende de ningún componente. */
export async function uploadOneFile(options: UploadOptions) {
  // Los archivos grandes van por la subida presignada; los demás, directo por el servidor
  const dto = options.file.size > DIRECT_UPLOAD_MAX_BYTES ? await uploadPresignedToR2(options) : await uploadDirectWithProgress(options)
  return mapRepositoryNodeDtoToRepoNode(dto)
}

/** Refresca lo que depende de los archivos y marca el paso de la guía. */
export function refreshAfterUpload(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
  queryClient.invalidateQueries({ queryKey: ["class-files"] })
  queryClient.invalidateQueries({ queryKey: ["repository-storage"] })
  const activeNanoId = useWorkspaceStore.getState().active?.nanoId
  if (activeNanoId) useWorkspaceGuideStore.getState().mark(activeNanoId, "resourceAdded")
}

/**
 * Hook Principal de Subida de Archivos con Mutación e Invalidación de Caché
 */
export function useFileUpload() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (options: UploadOptions) => uploadOneFile(options),
    onSuccess: (node) => {
      refreshAfterUpload(queryClient)
      sileo.success({
        title: "Archivo subido con éxito",
        description: node?.name ? `"${node.name}" está disponible en el repositorio.` : "El archivo se ha subido correctamente.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error en la subida",
        description: err?.message || "No se pudo subir el archivo.",
      })
    },
  })
}
