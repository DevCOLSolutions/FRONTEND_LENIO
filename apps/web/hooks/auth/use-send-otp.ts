import { useRequestOtp } from "./use-request-otp"

/**
 * Hook de compatibilidad que delega en useRequestOtp (/api/v1/auth/request-otp).
 */
export function useSendOtp() {
    return useRequestOtp()
}