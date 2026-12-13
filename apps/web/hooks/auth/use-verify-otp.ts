import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { AuthResponse, VerifyOtpDto } from "@/types/auth"

export function useVerifyOtp() {
    const queryClient = useQueryClient()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: async (payload: VerifyOtpDto) => {
            const data = await apiClient.post<AuthResponse>("/auth/verify-otp", payload)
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