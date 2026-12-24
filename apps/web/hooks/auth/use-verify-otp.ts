import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import { isTwoFactorChallenge, type SignInResult, type VerifyOtpDto } from "@/types/auth"

export function useVerifyOtp() {
    const queryClient = useQueryClient()
    const setAuth = useAuthStore((s) => s.setAuth)

    return useMutation({
        mutationFn: async (payload: VerifyOtpDto) => {
            const data = await apiClient.post<SignInResult>("/auth/verify-otp", payload)
            // Con la app autenticadora activa todavía no hay sesión.
            if (!isTwoFactorChallenge(data)) setAuth(data)
            return data
        },
        onSuccess: (data) => {
            // Solo consultar /auth/me si el usuario ya completó el onboarding
            if (!isTwoFactorChallenge(data) && data.isOnboarded) {
                queryClient.invalidateQueries({ queryKey: ["me"] })
            }
        },
    })
}