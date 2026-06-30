import { useMutation } from "@tanstack/react-query"

async function sendOtp(email: string) {
    const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
    })
    if (!res.ok) throw new Error("Error al enviar OTP")
    return res.json() as Promise<{ exists: boolean; message: string }>
}

export function useSendOtp() {
    return useMutation({
        mutationFn: sendOtp,
    })
}