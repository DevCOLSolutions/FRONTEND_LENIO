import { useQuery } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"
import { apiClient } from "@/lib/api"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"

export function useTemplate(nanoId: string) {
    return useQuery({
        queryKey: ["templates", nanoId],
        queryFn: async () => {
            const local = TemplateStorageService.getTemplateByNanoId(nanoId)
            if (local) return local

            try {
                return await apiClient.get<Template>(`/templates/${nanoId}`)
            } catch (err) {
                if (local) return local
                throw err
            }
        },
        enabled: Boolean(nanoId),
    })
}