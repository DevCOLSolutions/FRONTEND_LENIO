import { useQuery } from "@tanstack/react-query"
import { RepoNode } from "@/types/RepoNode"

async function fetchClassFiles(classId: string, parentId: string | null) {
    const params = new URLSearchParams()
    params.set("parentId", parentId ?? "null")

    const res = await fetch(`/api/clases/${classId}/files?${params.toString()}`)
    if (!res.ok) throw new Error("Error al cargar archivos")
    return res.json() as Promise<RepoNode[]>
}

export function useClassFiles(classId: string, parentId: string | null = null) {
    return useQuery({
        queryKey: ["class-files", classId, parentId],
        queryFn: () => fetchClassFiles(classId, parentId),
        enabled: !!classId,
    })
}