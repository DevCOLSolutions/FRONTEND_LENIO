"use client"

import { useState } from "react"
import { ArrowLeft, RefreshCwIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { sileo } from "sileo"
import { useSendTwoFactor, useVerifyTwoFactor } from "@/hooks/auth/use-two-factor"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { AuthResponse, TwoFactorChallenge, TwoFactorMethod } from "@/types/auth"
import { OtpCodeInput } from "./otp-code-input"

const METHOD_LABEL: Record<TwoFactorMethod, string> = {
    email: "Código por correo",
    totp: "App autenticadora",
    recovery: "Código de recuperación",
}

interface TwoFactorStepProps {
    challenge: TwoFactorChallenge
    onSuccess: (res: AuthResponse) => void
    onBack: () => void
}

/** Segundo paso del ingreso: código del correo, de la app autenticadora o de recuperación. */
export function TwoFactorStep({ challenge, onSuccess, onBack }: TwoFactorStepProps) {
    const [method, setMethod] = useState<TwoFactorMethod>(challenge.defaultMethod)
    const [code, setCode] = useState("")
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [trustDevice, setTrustDevice] = useState(false)

    const verify = useVerifyTwoFactor()
    const send = useSendTwoFactor()

    // Los códigos de recuperación existen cuando la app autenticadora está activa
    const methods: TwoFactorMethod[] = challenge.methods.includes("totp") ? [...new Set<TwoFactorMethod>([...challenge.methods, "recovery"])] : challenge.methods
    const otherMethods = methods.filter((m) => m !== method)
    const isRecovery = method === "recovery"
    const canSubmit = isRecovery ? code.trim().length > 0 : code.length === 6

    function changeMethod(next: TwoFactorMethod) {
        setMethod(next)
        setCode("")
        setErrorMessage(null)
    }

    async function handleVerify(e: React.FormEvent) {
        e.preventDefault()
        setErrorMessage(null)
        try {
            const res = await verify.mutateAsync({ challengeId: challenge.challengeId, method, code: code.trim(), trustDevice: method === "totp" && trustDevice })
            onSuccess(res)
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, "No pudimos verificar el código. Inténtalo de nuevo."))
        }
    }

    async function handleResend() {
        setErrorMessage(null)
        try {
            await send.mutateAsync({ challengeId: challenge.challengeId, method: "email" })
            sileo.success({ title: "Código enviado", description: "Revisa tu correo.", duration: 4000 })
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, "No pudimos reenviar el código."))
        }
    }

    return (
        <form onSubmit={handleVerify}>
            <FieldGroup>
                <Field>
                    <div className="flex items-start gap-3">
                        <Button variant="link" type="button" className="cursor-pointer" onClick={onBack}>
                            <ArrowLeft className="h-4 w-4" />
                            <span className="sr-only">Volver</span>
                        </Button>
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">Verifica que eres tú</p>
                            <p className="text-sm text-muted-foreground">
                                {method === "email" &&
                                    (challenge.maskedEmail ? `Te enviamos un código a ${challenge.maskedEmail}.` : "Te enviamos un código a tu correo.")}
                                {method === "totp" && "Escribe el código de tu app autenticadora."}
                                {method === "recovery" && "Escribe uno de tus códigos de recuperación."}
                            </p>
                        </div>
                    </div>
                </Field>

                <Field>
                    <div className="mb-1 flex items-center justify-between">
                        <FieldLabel htmlFor="two-factor-code">{METHOD_LABEL[method]}</FieldLabel>
                        {method === "email" && (
                            <Button variant="outline" size="xs" type="button" disabled={send.isPending} onClick={handleResend}>
                                <RefreshCwIcon className="h-3.5 w-3.5" />
                                {send.isPending ? "Enviando…" : "Reenviar"}
                            </Button>
                        )}
                    </div>
                    {isRecovery ? (
                        <Input id="two-factor-code" autoFocus autoComplete="off" placeholder="ABCD-EFGH" value={code} onChange={(e) => setCode(e.target.value)} />
                    ) : (
                        <OtpCodeInput id="two-factor-code" value={code} onChange={setCode} autoFocus />
                    )}
                </Field>

                {method === "totp" && (
                    <label className="flex items-start gap-2 text-sm text-foreground">
                        <input type="checkbox" className="mt-1" checked={trustDevice} onChange={(e) => setTrustDevice(e.target.checked)} />
                        <span>
                            Confiar en este equipo por 30 días
                            <span className="block text-xs text-muted-foreground">No lo marques en un computador compartido.</span>
                        </span>
                    </label>
                )}

                {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

                <Field>
                    <Button type="submit" className="w-fit" disabled={!canSubmit || verify.isPending}>
                        {verify.isPending ? <Spinner /> : "Verificar"}
                    </Button>
                </Field>

                {otherMethods.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                        {otherMethods.map((m) => (
                            <button key={m} type="button" onClick={() => changeMethod(m)} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                                Usar {METHOD_LABEL[m].toLowerCase()}
                            </button>
                        ))}
                    </div>
                )}
            </FieldGroup>
        </form>
    )
}
