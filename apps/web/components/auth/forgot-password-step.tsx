"use client"

import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldGroup, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Spinner } from "@workspace/ui/components/spinner"
import { sileo } from "sileo"
import { useForgotPassword, useResetPassword } from "@/hooks/auth/use-password-recovery"
import { getApiErrorMessage } from "@/lib/api/translator"
import { OtpCodeInput } from "./otp-code-input"

interface ForgotPasswordStepProps {
    initialEmail: string
    onDone: () => void
    onBack: () => void
}

/** Recuperar la contraseña: se pide el correo y luego el código recibido con la contraseña nueva. */
export function ForgotPasswordStep({ initialEmail, onDone, onBack }: ForgotPasswordStepProps) {
    const [step, setStep] = useState<1 | 2>(1)
    const [email, setEmail] = useState(initialEmail)
    const [code, setCode] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const forgot = useForgotPassword()
    const reset = useResetPassword()

    async function handleRequest(e: React.FormEvent) {
        e.preventDefault()
        setErrorMessage(null)
        try {
            await forgot.mutateAsync({ email })
            setStep(2)
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, "No pudimos enviar el código."))
        }
    }

    async function handleReset(e: React.FormEvent) {
        e.preventDefault()
        setErrorMessage(null)
        try {
            await reset.mutateAsync({ email, code, newPassword })
            sileo.success({ title: "Contraseña actualizada", description: "Ya puedes iniciar sesión con la nueva.", duration: 5000 })
            onDone()
        } catch (err) {
            setErrorMessage(getApiErrorMessage(err, "No pudimos cambiar la contraseña."))
        }
    }

    return (
        <form onSubmit={step === 1 ? handleRequest : handleReset}>
            <FieldGroup>
                <Field>
                    <div className="flex items-start gap-3">
                        <Button variant="link" type="button" className="cursor-pointer" onClick={step === 1 ? onBack : () => setStep(1)}>
                            <ArrowLeft className="h-4 w-4" />
                            <span className="sr-only">Volver</span>
                        </Button>
                        <div className="space-y-0.5">
                            <p className="text-sm font-medium text-foreground">Recuperar contraseña</p>
                            <p className="text-sm text-muted-foreground">
                                {step === 1 ? "Te enviaremos un código a tu correo." : "Escribe el código que te enviamos y tu contraseña nueva."}
                            </p>
                        </div>
                    </div>
                </Field>

                {step === 1 ? (
                    <Field>
                        <FieldLabel htmlFor="forgot-email">Correo electrónico</FieldLabel>
                        <Input id="forgot-email" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
                    </Field>
                ) : (
                    <>
                        <Field>
                            <FieldLabel htmlFor="forgot-code">Código</FieldLabel>
                            <OtpCodeInput id="forgot-code" value={code} onChange={setCode} autoFocus />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="forgot-password">Contraseña nueva</FieldLabel>
                            <Input id="forgot-password" type="password" required autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                            <p className="text-xs text-muted-foreground">Mínimo 10 caracteres, con letras y números.</p>
                        </Field>
                    </>
                )}

                {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}

                <Field>
                    <Button type="submit" className="w-fit" disabled={forgot.isPending || reset.isPending || (step === 2 && (code.length < 6 || !newPassword))}>
                        {forgot.isPending || reset.isPending ? <Spinner /> : step === 1 ? "Enviar código" : "Cambiar contraseña"}
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    )
}
