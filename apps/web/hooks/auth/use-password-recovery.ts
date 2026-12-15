import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"

export function useForgotPassword() {
    return useMutation({
        mutationFn: (payload: { email: string }) => apiClient.post<{ message?: string }>("/auth/password/forgot", payload),
    })
}

export function useResetPassword() {
    return useMutation({
        mutationFn: (payload: { email: string; code: string; newPassword: string }) =>
            apiClient.post<{ message?: string }>("/auth/password/reset", payload),
    })
}
