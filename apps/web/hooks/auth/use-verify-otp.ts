import { useMutation } from "@tanstack/react-query"

interface VerifyOtpPayload {
    email: string
    code: string
}

interface VerifyOtpResponse {
    isNewUser: boolean
    workspaceNanoId: string | null
}

async function verifyOtp(payload: VerifyOtpPayload) {
    const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })
    if (res.status === 401) throw new Error("Código inválido")
    if (!res.ok) throw new Error("Error inesperado")
    return res.json() as Promise<VerifyOtpResponse>
}

export function useVerifyOtp() {
    return useMutation({
        mutationFn: verifyOtp,
    })
}