import { useQuery } from "@tanstack/react-query"
import { documentApi, type DocumentSummary, type ListDocumentsParams } from "@/lib/builderTemplate/document-api"

export type TemplateListItem = DocumentSummary

/** Documentos del espacio de trabajo (sin los archivados, salvo que se pidan). */
export function useTemplates(params: ListDocumentsParams = {}) {
    return useQuery({
        queryKey: ["templates", "list", params],
        queryFn: () => documentApi.list(params),
    })
}
