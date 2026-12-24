"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ProtectAccountGate, useProtectionGate } from "@/components/application/account/protect-account-gate"
import { TwoFactorStep } from "@/components/auth/two-factor-step"
import { useEmailCode } from "@/hooks/auth/use-email-code"
import { useCompleteLogin } from "@/hooks/auth/use-login-password"
import { useMe } from "@/hooks/auth/use-me"
import { useAcceptInvitation, useInvitationPreview } from "@/hooks/invitations/use-invitation"
import { ApiError } from "@/lib/api/errors"
import { getApiErrorMessage } from "@/lib/api/translator"
import { clearPendingInvitation, setPendingInvitation } from "@/lib/invitations/pending-invitation"
import { useAuthStore } from "@/store/auth-store"
import { useOnboardingStore } from "@/store/onboarding-store"
import type { AuthResponse, TwoFactorChallenge } from "@/types/auth"
import type { Workspace } from "@/types/workspace"
import { InvitationCard, type InvitationSession, type InvitationView } from "./invitation-card"

const sameEmail = (a?: string | null, b?: string | null) =>
    Boolean(a && b) && a!.trim().toLowerCase() === b!.trim().toLowerCase()

/**
 * Conecta el modal con la sesión y con el servidor. El enlace del correo llega aquí:
 * - Sin sesión: el modal pide el código que llega al correo de la invitación. Verificarlo crea la cuenta
 *   (o entra a la que ya existe) y acepta la invitación, sin pasar por la página de inicio de sesión.
 * - Con sesión: la acepta directamente.
 */
export function InvitationScreen({ token }: { token: string }) {
    const router = useRouter()
    const storedUser = useAuthStore((s) => s.user)
    const me = useMe()
    const preview = useInvitationPreview(token)
    const accept = useAcceptInvitation(token)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [verifying, setVerifying] = useState(false)
    const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null)
    const completeLogin = useCompleteLogin()
    // El servidor pide la app antes de aceptar: se activa aquí mismo y luego se vuelve a «Unirme».
    const [needsApp, setNeedsApp] = useState(false)
    const protection = useProtectionGate(needsApp)

    const sessionUser = storedUser ?? me.data ?? null
    const checkingSession = !sessionUser && me.isLoading
    const sessionEmail = sessionUser?.email
    const invitedEmail = preview.data?.email ?? ""

    const exit = () => {
        clearPendingInvitation()
        router.replace(sessionUser ? "/" : "/auth")
    }

    /** Termina el recorrido: al espacio, o al onboarding si es una cuenta nueva (que acaba en el espacio invitado). */
    const finish = (workspace: Workspace, onboarded: boolean) => {
        clearPendingInvitation()
        const target = workspace.nanoId || workspace.publicId

        if (!onboarded) {
            useOnboardingStore.getState().updateFormData({ joinedWorkspaceNanoId: target })
            router.replace("/onboarding")
            return
        }
        router.replace(`/w/${target}`)
    }

    const acceptWith = (linkEmail: boolean, onboarded: boolean) => {
        accept.mutate(linkEmail, {
            onSuccess: (workspace) => finish(workspace, onboarded),
            onError: (error) => {
                // La cuenta ya existe y tiene sesión: vuelve el modal con «Unirme» para reintentar.
                setVerifying(false)
                if (error instanceof ApiError && error.code === "Workspace.AuthenticatorRequired") {
                    setNeedsApp(true)
                    return
                }
                setErrorMessage(getApiErrorMessage(error, "No pudimos aceptar la invitación. Inténtalo de nuevo."))
            },
        })
    }

    const emailCode = useEmailCode({
        email: invitedEmail,
        sendOnMount: verifying,
        // El código llegó al correo de la invitación: coincide con la cuenta, no hace falta asociar nada.
        onVerified: (auth: AuthResponse) => acceptWith(false, auth.isOnboarded),
        onSecondFactor: setChallenge,
    })

    let view: InvitationView
    if (preview.isLoading || checkingSession) {
        view = { kind: "loading" }
    } else if (!preview.data) {
        view = { kind: "invalid" }
    } else if (preview.data.isExpired) {
        view = { kind: "expired", inviterName: preview.data.inviterName }
    } else if (!preview.data.isPending) {
        view = { kind: "used" }
    } else {
        const session: InvitationSession = !sessionUser ? "guest" : sameEmail(sessionEmail, preview.data.email) ? "same-email" : "other-email"
        view = { kind: "ready", preview: preview.data, session, sessionEmail }
    }

    const handleJoin = () => {
        if (view.kind !== "ready") return
        setErrorMessage(null)

        if (view.session === "guest") {
            emailCode.reset()
            setVerifying(true)
            return
        }

        acceptWith(view.session === "other-email", storedUser?.isOnboarded ?? me.data?.isOnboarded ?? true)
    }

    /** Para quien ya tiene cuenta con otro correo: entra por la página de inicio de sesión y vuelve aquí. */
    const handleOtherAccount = () => {
        setPendingInvitation(token)
        router.push("/auth")
    }

    if (protection.required) {
        return (
            <div className="flex min-h-svh items-center bg-muted/30">
                <ProtectAccountGate gate={protection} onLeave={exit} leaveLabel="Ahora no" />
            </div>
        )
    }

    if (challenge) {
        return (
            <div className="flex min-h-svh items-center justify-center bg-muted/30 p-4">
                <div className="w-full max-w-sm">
                    <TwoFactorStep
                        challenge={challenge}
                        onSuccess={(auth) => {
                            completeLogin(auth)
                            setChallenge(null)
                            acceptWith(false, auth.isOnboarded)
                        }}
                        onBack={() => {
                            setChallenge(null)
                            setVerifying(false)
                        }}
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-svh bg-muted/30">
            <InvitationCard
                view={view}
                busy={accept.isPending}
                errorMessage={errorMessage}
                codeStep={
                    verifying
                        ? {
                              email: invitedEmail,
                              code: emailCode.code,
                              onCodeChange: emailCode.setCode,
                              onResend: emailCode.resend,
                              resending: emailCode.isResending,
                              errorMessage: emailCode.errorMessage,
                              canSubmit: emailCode.canSubmit && !accept.isPending,
                              submitting: emailCode.isVerifying || accept.isPending,
                              onSubmit: emailCode.submit,
                              onBack: () => setVerifying(false),
                          }
                        : undefined
                }
                onJoin={handleJoin}
                onLater={exit}
                onOtherAccount={handleOtherAccount}
            />
        </div>
    )
}
