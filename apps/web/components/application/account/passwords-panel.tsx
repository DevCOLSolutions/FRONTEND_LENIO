"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Spinner } from "@workspace/ui/components/spinner"
import { OtpCodeInput } from "@/components/auth/otp-code-input"
import { useAccountSecurity, useChangePassword, useCreatePassword } from "@/hooks/auth/use-account-security"
import { useRequestOtp } from "@/hooks/auth/use-request-otp"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useAuthStore } from "@/store/auth-store"
import { Panel, PanelError, PanelLoading, formatDateTime } from "./account-ui"

const POLICY_HINT = "Mínimo 10 caracteres, con letras y números."

function ChangePasswordForm({ lastChange }: { lastChange?: string | null }) {
    const [currentPassword, setCurrentPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const change = useChangePassword()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        try {
            await change.mutateAsync({ currentPassword, newPassword })
            setCurrentPassword("")
            setNewPassword("")
            sileo.success({ title: "Contraseña actualizada", description: "Cerramos tus otras sesiones por seguridad.", duration: 5000 })
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos cambiar la contraseña."))
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <Panel title="Cambiar contraseña" description={lastChange ? `Último cambio: ${formatDateTime(lastChange)}` : undefined}>
                <div className="space-y-1.5">
                    <Label htmlFor="current-password">Contraseña actual</Label>
                    <Input id="current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="new-password">Contraseña nueva</Label>
                    <Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    <p className="text-xs text-muted-foreground">{POLICY_HINT}</p>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" disabled={!currentPassword || !newPassword || change.isPending}>
                    {change.isPending ? <Spinner /> : "Cambiar contraseña"}
                </Button>
            </Panel>
        </form>
    )
}

function CreatePasswordForm() {
    const email = useAuthStore((s) => s.user?.email)
    const [codeSent, setCodeSent] = useState(false)
    const [otpCode, setOtpCode] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [error, setError] = useState<string | null>(null)
    const requestOtp = useRequestOtp()
    const create = useCreatePassword()

    async function sendCode() {
        if (!email) return
        setError(null)
        try {
            await requestOtp.mutateAsync({ email })
            setCodeSent(true)
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos enviar el código."))
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        try {
            await create.mutateAsync({ newPassword, otpCode })
            sileo.success({ title: "Contraseña creada", description: "Al entrar con ella te pediremos un segundo paso.", duration: 5000 })
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos crear la contraseña."))
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <Panel title="Crear contraseña" description="Hoy entras con un código por correo. Si creas una contraseña, al usarla te pediremos además un segundo paso.">
                {!codeSent ? (
                    <Button type="button" variant="outline" onClick={sendCode} disabled={requestOtp.isPending || !email}>
                        {requestOtp.isPending ? <Spinner /> : "Enviarme un código para confirmar"}
                    </Button>
                ) : (
                    <>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-password-code">Código que te enviamos a {email}</Label>
                            <OtpCodeInput id="create-password-code" value={otpCode} onChange={setOtpCode} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-password">Contraseña nueva</Label>
                            <Input id="create-password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                            <p className="text-xs text-muted-foreground">{POLICY_HINT}</p>
                        </div>
                        <Button type="submit" disabled={otpCode.length < 6 || !newPassword || create.isPending}>
                            {create.isPending ? <Spinner /> : "Crear contraseña"}
                        </Button>
                    </>
                )}
                {error && <p className="text-sm text-destructive">{error}</p>}
            </Panel>
        </form>
    )
}

export function PasswordsPanel() {
    const { data, isLoading, isError } = useAccountSecurity()

    if (isLoading) return <PanelLoading />
    if (isError || !data) return <PanelError message="No pudimos cargar el estado de tu contraseña." />

    return data.hasPassword ? <ChangePasswordForm lastChange={data.lastPasswordChangeUtc} /> : <CreatePasswordForm />
}
