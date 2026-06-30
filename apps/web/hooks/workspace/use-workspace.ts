import { useQuery } from "@tanstack/react-query"

async function fetchWorkspace(nanoId: string) {
    const res = await fetch(`/api/workspaces/${nanoId}`)
    if (res.status === 404) throw new Error("Workspace no encontrado")
    if (res.status === 403) throw new Error("Sin acceso")
    if (!res.ok) throw new Error("Error inesperado")
    return res.json()
}

export function useWorkspace(nanoId: string) {
    return useQuery({
        queryKey: ["workspace", nanoId],
        queryFn: () => fetchWorkspace(nanoId),
        enabled: !!nanoId,
    })
}