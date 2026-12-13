import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { AuthResponse } from "@/types/auth"

export function useRefreshToken() {
    const queryClient = useQueryClient()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: async () => {
            const data = await apiClient.post<AuthResponse>("/auth/refresh", {}, { skipAuthRefresh: true })
            setAuth(data)
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["me"] })
        },
    })
}
