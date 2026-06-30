import { useMutation, useQueryClient } from "@tanstack/react-query"

async function logout() {
    const res = await fetch("/api/auth/logout", { method: "POST" })
    if (!res.ok) throw new Error("Error al cerrar sesión")
}

export function useLogout() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: logout,
        onSuccess: () => {
            queryClient.clear()
        },
    })
}