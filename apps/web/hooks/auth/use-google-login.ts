import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { requestGoogleCode } from "@/lib/google-identity"
import type { AuthResponse } from "@/types/auth"

/** Abre el popup de Google y canjea el código en el backend por la sesión de Lenio. */
export function useGoogleLogin() {
    return useMutation({
        mutationFn: async () => {
            const code = await requestGoogleCode()
            return apiClient.post<AuthResponse>("/auth/google", { code })
        },
    })
}
