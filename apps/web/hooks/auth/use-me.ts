import { Me } from "@/types/user"
import { useQuery } from "@tanstack/react-query"

async function fetchMe() {
    const res = await fetch("/api/auth/me")
    if (!res.ok) throw new Error("No autenticado")
    return res.json() as Promise<Me>
}

export function useMe() {
    return useQuery({
        queryKey: ["me"],
        queryFn: fetchMe,
        retry: false,
    })
}