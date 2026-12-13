import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { LinkedEmail, LinkEmailRequestDto, LinkEmailVerifyDto } from "@/types/auth"

/**
 * Consulta la lista de correos vinculados al usuario autenticado.
 */
export function useLinkedEmails() {
    return useQuery({
        queryKey: ["linked-emails"],
        queryFn: () => apiClient.get<LinkedEmail[]>("/auth/emails"),
    })
}

/**
 * Solicita código OTP para vincular un correo secundario.
 */
export function useRequestLinkEmail() {
    return useMutation({
        mutationFn: (payload: LinkEmailRequestDto) =>
            apiClient.post<{ message: string }>("/auth/emails/request-link", payload),
    })
}

/**
 * Verifica el código OTP y asocia el correo secundario.
 */
export function useVerifyLinkEmail() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload: LinkEmailVerifyDto) =>
            apiClient.post<LinkedEmail>("/auth/emails/verify-link", payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["linked-emails"] })
        },
    })
}

/**
 * Establece un correo vinculado como primario.
 */
export function useSetPrimaryEmail() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (emailId: string) =>
            apiClient.put<{ message: string }>(`/auth/emails/${emailId}/primary`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["linked-emails"] })
            queryClient.invalidateQueries({ queryKey: ["me"] })
        },
    })
}

/**
 * Elimina un correo secundario vinculado.
 */
export function useDeleteLinkedEmail() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (emailId: string) =>
            apiClient.delete<{ message: string }>(`/auth/emails/${emailId}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["linked-emails"] })
        },
    })
}
