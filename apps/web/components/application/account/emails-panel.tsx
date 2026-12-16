"use client"

import { useState } from "react"
import { Loader2, Mail, Plus } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useAuthStore } from "@/store/auth-store"
import { getApiErrorMessage } from "@/lib/api/translator"
import { GoogleIcon } from "@/components/auth/provider-icons"
import { useMe } from "@/hooks/auth/use-me"
import { useUnlinkGoogle } from "@/hooks/auth/use-account-security"
import {
    useDeleteLinkedEmail,
    useLinkedEmails,
    useRequestLinkEmail,
    useSetPrimaryEmail,
    useVerifyLinkEmail,
} from "@/hooks/auth/use-linked-emails"

type AddStep = "closed" | "email" | "code"

export function EmailsPanel() {
    const { data: linked = [], isLoading } = useLinkedEmails()
    const user = useAuthStore((s) => s.user)
    // El correo con el que entraste siempre aparece, aunque el servidor solo devuelva los vinculados
    const emails =
        user?.email && !linked.some((e) => e.email.toLowerCase() === user.email.toLowerCase())
            ? [{ id: "account-email", email: user.email, isPrimary: !linked.some((e) => e.isPrimary), isVerified: true, createdAtUtc: "" }, ...linked]
            : linked
    const { data: me } = useMe()
    const googleLinked = me?.linkedProviders?.includes("google") ?? false
    const unlinkGoogle = useUnlinkGoogle()
    const [confirmingGoogle, setConfirmingGoogle] = useState(false)
    const setPrimary = useSetPrimaryEmail()
    const remove = useDeleteLinkedEmail()
    const requestLink = useRequestLinkEmail()
    const verifyLink = useVerifyLinkEmail()

    const [step, setStep] = useState<AddStep>("closed")
    const [newEmail, setNewEmail] = useState("")
    const [code, setCode] = useState("")
    const [confirmingId, setConfirmingId] = useState<string | null>(null)

    const validEmail = /^\S+@\S+\.\S+$/.test(newEmail.trim())
    const fail = (title: string, err: unknown) => sileo.error({ title, description: getApiErrorMessage(err) })

    const sendCode = () => {
        requestLink.mutate(
            { email: newEmail.trim() },
            { onSuccess: () => setStep("code"), onError: (err) => fail("No pudimos enviar el código", err) }
        )
    }
    const verify = () => {
        verifyLink.mutate(
            { email: newEmail.trim(), code: code.trim() },
            {
                onSuccess: () => {
                    sileo.success({ title: "Correo agregado" })
                    setStep("closed")
                    setNewEmail("")
                    setCode("")
                },
                onError: (err) => fail("El código no es válido", err),
            }
        )
    }

    return (
        <div className="space-y-4">
            {isLoading ? (
                <Skeleton className="h-24 rounded-lg" />
            ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                    {emails.map((item) => (
                        <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                            <Mail className="size-4 shrink-0 text-muted-foreground" />
                            <p className="min-w-0 flex-1 truncate text-sm text-foreground">{item.email}</p>
                            {item.isPrimary && <Badge variant="secondary">Principal</Badge>}
                            {!item.isVerified && <Badge variant="outline">Sin verificar</Badge>}
                            {!item.isPrimary && item.id !== "account-email" && (
                                <div className="flex gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="h-9 text-sm"
                                        disabled={setPrimary.isPending}
                                        onClick={() =>
                                            setPrimary.mutate(item.id, {
                                                onSuccess: () => sileo.success({ title: "Correo principal actualizado" }),
                                                onError: (err) => fail("No pudimos cambiar el correo principal", err),
                                            })
                                        }
                                    >
                                        Hacer principal
                                    </Button>
                                    {confirmingId === item.id ? (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            className="h-9 text-sm"
                                            disabled={remove.isPending}
                                            onClick={() =>
                                                remove.mutate(item.id, {
                                                    onSuccess: () => {
                                                        setConfirmingId(null)
                                                        sileo.success({ title: "Correo quitado" })
                                                    },
                                                    onError: (err) => fail("No pudimos quitar el correo", err),
                                                })
                                            }
                                        >
                                            {remove.isPending && <Loader2 className="size-4 animate-spin" />}
                                            Confirmar
                                        </Button>
                                    ) : (
                                        <Button type="button" variant="ghost" className="h-9 text-sm" onClick={() => setConfirmingId(item.id)}>
                                            Quitar
                                        </Button>
                                    )}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {googleLinked && (
                <div className="space-y-2">
                    <h3 className="text-sm font-medium text-foreground">Cuentas conectadas</h3>
                    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                        <GoogleIcon className="size-4 shrink-0" />
                        <div className="min-w-0 flex-1">
                            <p className="text-sm text-foreground">Google</p>
                            <p className="text-sm text-muted-foreground">Puedes entrar a Lenio con tu cuenta de Google.</p>
                        </div>
                        {confirmingGoogle ? (
                            <Button
                                type="button"
                                variant="destructive"
                                className="h-9 text-sm"
                                disabled={unlinkGoogle.isPending}
                                onClick={() =>
                                    unlinkGoogle.mutate(undefined, {
                                        onSuccess: () => {
                                            setConfirmingGoogle(false)
                                            sileo.success({ title: "Google desvinculado" })
                                        },
                                        onError: (err) => fail("No pudimos desvincular Google", err),
                                    })
                                }
                            >
                                {unlinkGoogle.isPending && <Loader2 className="size-4 animate-spin" />}
                                Confirmar
                            </Button>
                        ) : (
                            <Button type="button" variant="ghost" className="h-9 text-sm" onClick={() => setConfirmingGoogle(true)}>
                                Desvincular
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {step === "closed" ? (
                <Button type="button" variant="outline" className="h-10 gap-2 text-sm" onClick={() => setStep("email")}>
                    <Plus className="size-4" />
                    Agregar correo
                </Button>
            ) : (
                <div className="space-y-3 rounded-lg border border-border bg-card p-4">
                    <p className="text-sm font-medium text-foreground">
                        {step === "email" ? "Escribe el correo que quieres agregar" : `Escribe el código que enviamos a ${newEmail.trim()}`}
                    </p>
                    {step === "email" ? (
                        <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="nombre@correo.com" autoComplete="off" />
                    ) : (
                        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código de verificación" inputMode="numeric" autoComplete="one-time-code" />
                    )}
                    <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" className="h-10 text-sm" onClick={() => { setStep("closed"); setCode("") }}>
                            Cancelar
                        </Button>
                        {step === "email" ? (
                            <Button type="button" className="h-10 text-sm" disabled={!validEmail || requestLink.isPending} onClick={sendCode}>
                                {requestLink.isPending && <Loader2 className="size-4 animate-spin" />}
                                Enviar código
                            </Button>
                        ) : (
                            <Button type="button" className="h-10 text-sm" disabled={!code.trim() || verifyLink.isPending} onClick={verify}>
                                {verifyLink.isPending && <Loader2 className="size-4 animate-spin" />}
                                Verificar
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
