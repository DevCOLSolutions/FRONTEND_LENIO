import { useQuery } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"

async function fetchTemplate(nanoId: string) {
    const res = await fetch(`/api/templates/${nanoId}`)
    if (!res.ok) throw new Error("Formato no encontrado")
    return res.json() as Promise<Template>
}

export function useTemplate(nanoId: string) {
    return useQuery({
        queryKey: ["templates", nanoId],
        queryFn: () => fetchTemplate(nanoId),
        enabled: Boolean(nanoId),
    })
}