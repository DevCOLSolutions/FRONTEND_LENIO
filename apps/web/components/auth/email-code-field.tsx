"use client"

import { RefreshCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { OtpCodeInput } from "./otp-code-input"

interface EmailCodeFieldProps {
    email: string
    code: string
    onCodeChange: (value: string) => void
    onResend: () => void
    resending?: boolean
    /** Solo el cuerpo (aviso, código y «reenviar»): el botón de verificar lo pone quien lo usa. */
    id?: string
}

/** Aviso de a dónde llegó el código, campo de 6 dígitos y «reenviar». Lo comparten el inicio de sesión y la invitación. */
export function EmailCodeField({ email, code, onCodeChange, onResend, resending = false, id = "otp-verification" }: EmailCodeFieldProps) {
    const t = useTranslations("auth")

    return (
        <>
            <p className="text-sm text-muted-foreground">{t.rich("otp.sentTo", { email, primary: (chunks) => <span className="text-primary">{chunks}</span> })}</p>
            <Field>
                <div className="mb-1 flex items-center justify-between">
                    <FieldLabel htmlFor={id}>{t("otp.label")}</FieldLabel>
                    <Button variant="outline" size="xs" type="button" disabled={resending} onClick={onResend}>
                        <RefreshCwIcon className="h-3.5 w-3.5" />
                        {resending ? t("otp.resending") : t("otp.resend")}
                    </Button>
                </div>
                <OtpCodeInput id={id} value={code} onChange={onCodeChange} autoFocus />
            </Field>
        </>
    )
}
