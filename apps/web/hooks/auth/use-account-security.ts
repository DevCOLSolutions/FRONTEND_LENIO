import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useAuthStore } from "@/store/auth-store"
import type { AccountSecurity, ActiveSession, RecoveryCodes, TotpSetup, UserPreferences } from "@/types/auth"
import type { UserMe } from "@/types/user"

const SECURITY_KEY = ["account-security"] as const
const SESSIONS_KEY = ["account-sessions"] as const
const PREFERENCES_KEY = ["account-preferences"] as const

export function useAccountSecurity() {
    return useQuery({
        queryKey: SECURITY_KEY,
        queryFn: () => apiClient.get<AccountSecurity>("/auth/security"),
    })
}

/** Crea la contraseña de una cuenta que solo entraba por código. Requiere un código reciente al correo. */
export function useCreatePassword() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: { newPassword: string; otpCode: string }) => apiClient.post("/auth/password", payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: SECURITY_KEY }),
    })
}

export function useChangePassword() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: { currentPassword: string; newPassword: string }) => apiClient.put("/auth/password", payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SECURITY_KEY })
            queryClient.invalidateQueries({ queryKey: SESSIONS_KEY })
        },
    })
}

export function useTotpSetup() {
    return useMutation({
        // otpCode: código del correo para activar. currentCode: código de la app actual para cambiar de celular.
        mutationFn: (payload: { otpCode?: string; currentCode?: string }) =>
            apiClient.post<TotpSetup>("/auth/2fa/totp/setup", payload),
    })
}

export function useTotpEnable() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: { code: string }) => apiClient.post<RecoveryCodes>("/auth/2fa/totp/enable", payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SECURITY_KEY })
            queryClient.invalidateQueries({ queryKey: SESSIONS_KEY })
        },
    })
}

export function useTotpDisable() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: { password: string; code: string }) => apiClient.delete("/auth/2fa/totp", payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: SECURITY_KEY })
            queryClient.invalidateQueries({ queryKey: SESSIONS_KEY })
        },
    })
}

export function useRegenerateRecoveryCodes() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: { password: string; code: string }) =>
            apiClient.post<RecoveryCodes>("/auth/2fa/recovery-codes/regenerate", payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: SECURITY_KEY }),
    })
}

export function useActiveSessions() {
    return useQuery({
        queryKey: SESSIONS_KEY,
        queryFn: () => apiClient.get<ActiveSession[]>("/auth/sessions"),
    })
}

export function useRevokeSession() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`/auth/sessions/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY }),
    })
}

export function useRevokeOtherSessions() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: () => apiClient.delete("/auth/sessions"),
        // También se olvidan los demás equipos de confianza.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["auth"] }),
    })
}

/** Actualiza nombre y apellido del perfil. */
export function useUpdateProfile() {
    const queryClient = useQueryClient()
    const setUser = useAuthStore((s) => s.setUser)

    return useMutation({
        mutationFn: (payload: { firstName: string; lastName: string; avatarUrl?: string | null }) =>
            apiClient.put<UserMe>("/auth/me", payload),
        onSuccess: (data) => {
            const current = useAuthStore.getState().user
            if (current) {
                setUser({ ...current, firstName: data.firstName, lastName: data.lastName, name: undefined })
            }
            queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })
        },
    })
}

/** Preferencias de la cuenta guardadas en el servidor (espacio con el que se abre Lenio). */
export function useUserPreferences() {
    return useQuery({
        queryKey: PREFERENCES_KEY,
        queryFn: () => apiClient.get<UserPreferences>("/auth/preferences"),
    })
}

export function useUpdateUserPreferences() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload: UserPreferences) => apiClient.put<UserPreferences>("/auth/preferences", payload),
        onSuccess: (data) => {
            queryClient.setQueryData(PREFERENCES_KEY, data)
            queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })
        },
    })
}

/** Desvincula Google de la cuenta (el backend lo rechaza si sería el último método de ingreso). */
export function useUnlinkGoogle() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: () => apiClient.delete<{ message?: string }>("/auth/providers/google"),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })
            queryClient.invalidateQueries({ queryKey: SECURITY_KEY })
        },
    })
}
