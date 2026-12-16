"use client"

import { useState } from "react"
import { Check, Copy, ShieldCheck } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Spinner } from "@workspace/ui/components/spinner"
import { OtpCodeInput } from "@/components/auth/otp-code-input"
import {
    useAccountSecurity,
    useRegenerateRecoveryCodes,
    useTotpDisable,
    useTotpEnable,
    useTotpSetup,
} from "@/hooks/auth/use-account-security"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PASSWORD_LOGIN_ENABLED } from "@/lib/auth-features"
import type { AccountSecurity, TotpSetup } from "@/types/auth"
import { Panel, PanelError, PanelLoading, Row } from "./account-ui"

type Flow =
    | { kind: "idle" }
    | { kind: "password" }
    | { kind: "scan"; setup: TotpSetup }
    | { kind: "codes"; codes: string[] }
    | { kind: "disable" }
    | { kind: "regenerate" }

async function copyText(text: string, label: string) {
    try {
        await navigator.clipboard.writeText(text)
        sileo.success({ title: `${label} copiado`, duration: 2000 })
    } catch {
        sileo.error({ title: "No se pudo copiar", duration: 3000 })
    }
}

function RecoveryCodesView({ codes, onDone }: { codes: string[]; onDone: () => void }) {
    return (
        <Panel title="Códigos de recuperación" description="Guárdalos en un lugar seguro. Cada uno sirve una sola vez y no volverás a verlos.">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 p-3 font-mono text-sm">
                {codes.map((c) => (
                    <span key={c}>{c}</span>
                ))}
            </div>
            <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => copyText(codes.join("\n"), "Códigos")}>
                    <Copy className="size-4" />
                    Copiar
                </Button>
                <Button type="button" onClick={onDone}>
                    Ya los guardé
                </Button>
            </div>
        </Panel>
    )
}

/** Pide contraseña y un código de la app para desactivar la app autenticadora o regenerar los códigos de recuperación. */
function ConfirmWithCode({
    title,
    description,
    actionLabel,
    pending,
    error,
    onSubmit,
    onCancel,
}: {
    title: string
    description: string
    actionLabel: string
    pending: boolean
    error: string | null
    onSubmit: (password: string, code: string) => void
    onCancel: () => void
}) {
    const [password, setPassword] = useState("")
    const [code, setCode] = useState("")

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                onSubmit(password, code)
            }}
        >
            <Panel title={title} description={description}>
                <div className="space-y-1.5">
                    <Label htmlFor="totp-confirm-password">Tu contraseña</Label>
                    <Input id="totp-confirm-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="totp-confirm-code">Código de tu app autenticadora</Label>
                    <OtpCodeInput id="totp-confirm-code" value={code} onChange={setCode} />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex gap-2">
                    <Button type="submit" disabled={!password || code.length < 6 || pending}>
                        {pending ? <Spinner /> : actionLabel}
                    </Button>
                    <Button type="button" variant="ghost" onClick={onCancel}>
                        Cancelar
                    </Button>
                </div>
            </Panel>
        </form>
    )
}

function TotpSection({ security }: { security: AccountSecurity }) {
    const [flow, setFlow] = useState<Flow>({ kind: "idle" })
    const [password, setPassword] = useState("")
    const [code, setCode] = useState("")
    const [error, setError] = useState<string | null>(null)

    const setup = useTotpSetup()
    const enable = useTotpEnable()
    const disable = useTotpDisable()
    const regenerate = useRegenerateRecoveryCodes()

    const totpEnabled = security.twoFactor.methods.includes("totp")

    function reset(next: Flow = { kind: "idle" }) {
        setFlow(next)
        setPassword("")
        setCode("")
        setError(null)
    }

    async function startSetup(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        try {
            const res = await setup.mutateAsync({ currentPassword: password })
            setPassword("")
            setFlow({ kind: "scan", setup: res })
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos iniciar la configuración."))
        }
    }

    async function confirmEnable(e: React.FormEvent) {
        e.preventDefault()
        setError(null)
        try {
            const res = await enable.mutateAsync({ code })
            reset({ kind: "codes", codes: res.recoveryCodes })
        } catch (err) {
            setError(getApiErrorMessage(err, "El código no es correcto."))
        }
    }

    async function confirmDisable(pwd: string, totp: string) {
        setError(null)
        try {
            await disable.mutateAsync({ password: pwd, code: totp })
            sileo.success({ title: "App autenticadora desactivada", duration: 4000 })
            reset()
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos desactivarla."))
        }
    }

    async function confirmRegenerate(pwd: string, totp: string) {
        setError(null)
        try {
            const res = await regenerate.mutateAsync({ password: pwd, code: totp })
            reset({ kind: "codes", codes: res.recoveryCodes })
        } catch (err) {
            setError(getApiErrorMessage(err, "No pudimos generar códigos nuevos."))
        }
    }

    if (flow.kind === "codes") return <RecoveryCodesView codes={flow.codes} onDone={() => reset()} />

    if (flow.kind === "password") {
        return (
            <form onSubmit={startSetup}>
                <Panel title="Activar app autenticadora" description="Confirma tu contraseña para empezar.">
                    <div className="space-y-1.5">
                        <Label htmlFor="totp-setup-password">Tu contraseña</Label>
                        <Input id="totp-setup-password" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <div className="flex gap-2">
                        <Button type="submit" disabled={!password || setup.isPending}>
                            {setup.isPending ? <Spinner /> : "Continuar"}
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => reset()}>
                            Cancelar
                        </Button>
                    </div>
                </Panel>
            </form>
        )
    }

    if (flow.kind === "scan") {
        return (
            <form onSubmit={confirmEnable}>
                <Panel title="Agrega Lenio a tu app" description="En Google Authenticator, Authy o 1Password agrega una cuenta con esta clave y escribe el código que muestre.">
                    <div className="space-y-1.5">
                        <Label>Clave</Label>
                        <div className="flex items-center gap-2">
                            <code className="min-w-0 flex-1 break-all rounded-lg bg-muted/40 px-3 py-2 font-mono text-sm">{flow.setup.secret}</code>
                            <Button type="button" variant="outline" size="icon" onClick={() => copyText(flow.setup.secret, "Clave")}>
                                <Copy className="size-4" />
                                <span className="sr-only">Copiar clave</span>
                            </Button>
                        </div>
                        <a href={flow.setup.otpauthUri} className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                            Abrir en mi app autenticadora
                        </a>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="totp-enable-code">Código de 6 dígitos</Label>
                        <OtpCodeInput id="totp-enable-code" value={code} onChange={setCode} />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <div className="flex gap-2">
                        <Button type="submit" disabled={code.length < 6 || enable.isPending}>
                            {enable.isPending ? <Spinner /> : "Activar"}
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => reset()}>
                            Cancelar
                        </Button>
                    </div>
                </Panel>
            </form>
        )
    }

    if (flow.kind === "disable") {
        return (
            <ConfirmWithCode
                title="Desactivar app autenticadora"
                description="Cerraremos tus otras sesiones y volverás a recibir el código por correo."
                actionLabel="Desactivar"
                pending={disable.isPending}
                error={error}
                onSubmit={confirmDisable}
                onCancel={() => reset()}
            />
        )
    }

    if (flow.kind === "regenerate") {
        return (
            <ConfirmWithCode
                title="Códigos de recuperación nuevos"
                description="Los anteriores dejarán de funcionar."
                actionLabel="Generar códigos"
                pending={regenerate.isPending}
                error={error}
                onSubmit={confirmRegenerate}
                onCancel={() => reset()}
            />
        )
    }

    if (!totpEnabled) {
        return (
            <Row title="App autenticadora" description={security.hasPassword ? "Usa una app para generar el código en lugar de recibirlo por correo." : "Primero crea una contraseña en la sección Contraseñas."}>
                <Button variant="outline" size="sm" disabled={!security.hasPassword} onClick={() => reset({ kind: "password" })}>
                    Activar
                </Button>
            </Row>
        )
    }

    return (
        <div className="space-y-3">
            <Row title="App autenticadora" description="Generas el código en tu app al entrar con contraseña.">
                <Badge variant="secondary" className="gap-1">
                    <Check className="size-3" />
                    Activa
                </Badge>
            </Row>
            <Row
                title="Códigos de recuperación"
                description={`Te quedan ${security.twoFactor.recoveryCodesRemaining} por usar. Sirven si pierdes el acceso a tu app.`}
            >
                <Button variant="outline" size="sm" onClick={() => reset({ kind: "regenerate" })}>
                    Generar nuevos
                </Button>
            </Row>
            <Button variant="outline" onClick={() => reset({ kind: "disable" })}>
                Desactivar app autenticadora
            </Button>
        </div>
    )
}

export function SecurityPanel() {
    const { data: security, isLoading, isError } = useAccountSecurity()

    if (isLoading) return <PanelLoading />
    if (isError || !security) return <PanelError message="No pudimos cargar la seguridad de tu cuenta." />

    return (
        <div className="space-y-3">
            <Row title="Código por correo" description="Entras con un código que te enviamos a tu correo.">
                <Badge variant="secondary" className="gap-1">
                    <Check className="size-3" />
                    Activo
                </Badge>
            </Row>
            {PASSWORD_LOGIN_ENABLED && (
            <Row
                title="Contraseña"
                description={security.hasPassword ? "Al entrar con ella te pedimos un segundo paso." : "Aún no tienes una. Puedes crearla en la sección Contraseñas."}
            >
                {security.hasPassword ? (
                    <Badge variant="secondary" className="gap-1">
                        <ShieldCheck className="size-3" />
                        Con verificación
                    </Badge>
                ) : (
                    <Badge variant="outline">Sin crear</Badge>
                )}
            </Row>
            )}
            {PASSWORD_LOGIN_ENABLED && <TotpSection security={security} />}
        </div>
    )
}
