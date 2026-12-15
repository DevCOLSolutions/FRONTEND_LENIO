import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useAuthStore } from "@/store/auth-store"
import type { AuthResponse, LoginPasswordDto, TwoFactorChallenge } from "@/types/auth"

/** Con contraseña, el backend responde con un reto de segundo factor y no entrega la sesión todavía. */
export function useLoginPassword() {
    return useMutation({
        mutationFn: (payload: LoginPasswordDto) => apiClient.post<TwoFactorChallenge>("/auth/login-password", payload),
    })
}

/** Guarda la sesión y refresca los datos del usuario tras un inicio de sesión completo. */
export function useCompleteLogin() {
    const queryClient = useQueryClient()
    const setAuth = useAuthStore((s) => s.setAuth)

    return (data: AuthResponse) => {
        setAuth(data)
        // Solo consultar el arranque si el usuario ya completó el onboarding
        if (data?.isOnboarded) {
            queryClient.invalidateQueries({ queryKey: ["me"] })
        }
    }
}
