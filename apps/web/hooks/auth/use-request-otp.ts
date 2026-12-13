import { useMutation } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { RequestOtpDto, RequestOtpResponse } from "@/types/auth"

export function useRequestOtp() {
    return useMutation({
        mutationFn: (payload: RequestOtpDto | string) => {
            const body = typeof payload === "string" ? { email: payload } : payload
            return apiClient.post<RequestOtpResponse>("/auth/request-otp", body)
        },
    })
}
