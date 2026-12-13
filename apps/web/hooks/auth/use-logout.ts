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
                clearAuth()
                useWorkspaceStore.setState({ active: null, all: [] })
                queryClient.clear()
            }
        },
    })
}