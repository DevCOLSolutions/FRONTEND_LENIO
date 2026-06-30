import { Section } from "@/components/application/repository/repository-container"
import { RepoNode } from "@/types/RepoNode"
import { useQuery } from "@tanstack/react-query"


interface RepositorioResponse {
    items: RepoNode[]
}

async function fetchRepositorio(section: Section, parentId: string | null) {
    const params = new URLSearchParams()
    params.set("section", section)
    params.set("parentId", parentId ?? "null")

    const res = await fetch(`/api/repositorio?${params.toString()}`)
    if (!res.ok) throw new Error("Error al cargar el repositorio")
    return res.json() as Promise<RepositorioResponse>
}

export function useRepositorio(section: Section, parentId: string | null) {
    return useQuery({
        queryKey: ["repositorio", section, parentId],
        queryFn: () => fetchRepositorio(section, parentId),
    })
}