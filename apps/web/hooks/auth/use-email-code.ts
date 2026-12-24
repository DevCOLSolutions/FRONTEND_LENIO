import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { useRequestOtp } from "@/hooks/auth/use-request-otp"
import { useVerifyOtp } from "@/hooks/auth/use-verify-otp"
import { getApiErrorMessage } from "@/lib/api/translator"
import { isTwoFactorChallenge, type AuthResponse, type TwoFactorChallenge } from "@/types/auth"

interface UseEmailCodeOptions {
    email: string
    /** Envía el código al abrir el paso (la invitación ya sabe a qué correo). El inicio de sesión lo envía antes, en su primer paso. */
    sendOnMount?: boolean
    onVerified: (auth: AuthResponse) => void
    /** La cuenta tiene app autenticadora: falta ese paso antes de abrir la sesión. */
    onSecondFactor: (challenge: TwoFactorChallenge) => void
}

/**
 * Código de 6 dígitos que llega por correo: lo piden el inicio de sesión y el modal de invitación.
 * Verificarlo crea la cuenta si todavía no existe (el correo queda verificado) o entra a la que ya existe.
 */
export function useEmailCode({ email, sendOnMount = false, onVerified, onSecondFactor }: UseEmailCodeOptions) {
    const t = useTranslations("auth")
    const requestOtp = useRequestOtp()
    const verifyOtp = useVerifyOtp()
    const [code, setCode] = useState("")
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    // Evita enviar dos códigos en desarrollo (React monta los efectos dos veces).
    const autoSent = useRef(false)

    const { mutateAsync: sendCode } = requestOtp

    const resend = useCallback(async () => {
        setErrorMessage(null)
        try {
            await sendCode({ email })
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, t("errors.sendOtp")))
        }
    }, [email, sendCode, t])

    useEffect(() => {
        if (!sendOnMount || autoSent.current) return
        autoSent.current = true
        void resend()
    }, [sendOnMount, resend])

    const submit = useCallback(async () => {
        setErrorMessage(null)
        try {
            const result = await verifyOtp.mutateAsync({ email, code })
            if (isTwoFactorChallenge(result)) onSecondFactor(result)
            else onVerified(result)
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, t("errors.invalidOtp")))
        }
    }, [code, email, onSecondFactor, onVerified, t, verifyOtp])

    const reset = useCallback(() => {
        setCode("")
        setErrorMessage(null)
    }, [])

    return {
        code,
        setCode,
        errorMessage,
        canSubmit: code.length >= 6 && !verifyOtp.isPending,
        isVerifying: verifyOtp.isPending,
        isResending: requestOtp.isPending,
        resend,
        submit,
        reset,
    }
}
