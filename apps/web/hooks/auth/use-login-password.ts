import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { AuthResponse, LoginPasswordDto } from "@/types/auth"

export function useLoginPassword() {
    const queryClient = useQueryClient()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: async (payload: LoginPasswordDto) => {
            const data = await apiClient.post<AuthResponse>("/auth/login-password", payload)
            setAuth(data)
            return data
        },
        onSuccess: (data) => {
            // Solo consultar /auth/me si el usuario ya completó el onboarding
            if (data?.isOnboarded) {
                queryClient.invalidateQueries({ queryKey: ["me"] })
            }
        },
    })
}
