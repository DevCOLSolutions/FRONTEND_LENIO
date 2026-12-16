import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { LogoutResponse } from "@/types/auth"

export function useLogout() {
    const queryClient = useQueryClient()
    const clearAuth = useAuthStore((s) => s.clearAuth)

    return useMutation({
        mutationFn: async () => {
            try {
                return await apiClient.post<LogoutResponse>("/auth/logout", {}, { skipAuthRefresh: true })
            } finally {
                // Primero se sale de la página: si se limpiara antes, la pantalla mostraría
                // esqueletos de carga mientras los datos desaparecen. La recarga completa
                // también descarta todo lo que había en memoria.
                window.location.assign("/auth")
                clearAuth()
                useWorkspaceStore.setState({ active: null, all: [] })
                queryClient.clear()
            }
        },
    })
}
