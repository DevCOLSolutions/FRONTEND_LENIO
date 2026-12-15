import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useCompleteLogin } from "@/hooks/auth/use-login-password"
import type { AuthResponse, TwoFactorSendDto, TwoFactorVerifyDto } from "@/types/auth"

/** Reenvía el código del segundo factor al correo. */
export function useSendTwoFactor() {
    return useMutation({
        mutationFn: (payload: TwoFactorSendDto) => apiClient.post<{ message?: string }>("/auth/2fa/send", payload),
    })
}

/** Verifica el segundo factor (correo, app autenticadora o código de recuperación) y abre la sesión. */
export function useVerifyTwoFactor() {
    const completeLogin = useCompleteLogin()

    return useMutation({
        mutationFn: async (payload: TwoFactorVerifyDto) => {
            const data = await apiClient.post<AuthResponse>("/auth/2fa/verify", payload)
            completeLogin(data)
            return data
        },
    })
}
