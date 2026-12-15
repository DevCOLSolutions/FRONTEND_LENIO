import { useQuery, useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { FileDownloadInfo, FilePreviewInfo, ApiResponse } from "@/types/repository"
import { sileo } from "sileo"

/**
 * Hook para descargar un archivo forzando el nombre original
 */
export function useFileDownload() {
  return useMutation({
    mutationFn: async ({
      nodeId,
      fileName,
    }: {
      nodeId: string
      fileName?: string
    }) => {
      const res = await apiClient.get<
        FileDownloadInfo | ApiResponse<FileDownloadInfo>
      >(`/repository/files/${nodeId}/download`)

      const data: FileDownloadInfo =
        res && "data" in res && (res as any).data ? (res as any).data : res

      if (!data?.downloadUrl) {
        throw new Error("No se pudo obtener la URL de descarga.")
      }

      // Iniciar descarga en el navegador
      const downloadName = data.fileName || fileName || "archivo"
      const link = document.createElement("a")
      link.href = data.downloadUrl
      link.download = downloadName
      link.target = "_blank"
      link.rel = "noopener noreferrer"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      return data
    },
    onSuccess: (data) => {
      sileo.success({
        title: "Descarga iniciada",
        description: data?.fileName
          ? `Descargando "${data.fileName}"...`
          : "La descarga ha comenzado.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al descargar",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo generar el enlace de descarga.",
      })
    },
  })
}

/**
 * Hook para consultar la URL de previsualización en línea (inline)
 */
export function useFilePreview(nodeId?: string | null) {
  return useQuery({
    queryKey: ["repository-file-preview", nodeId],
    queryFn: async () => {
      if (!nodeId) return null
      const res = await apiClient.get<
        FilePreviewInfo | ApiResponse<FilePreviewInfo>
      >(`/repository/files/${nodeId}/preview`)

      const data: FilePreviewInfo =
        res && "data" in res && (res as any).data ? (res as any).data : res

      // El backend entrega la URL como `downloadUrl`; el visor la usa como `previewUrl`.
      const raw = data as FilePreviewInfo & { downloadUrl?: string }
      return { ...data, previewUrl: raw.previewUrl || raw.downloadUrl || "" }
    },
    enabled: !!nodeId,
    staleTime: 1000 * 60 * 5, // 5 min
  })
}
