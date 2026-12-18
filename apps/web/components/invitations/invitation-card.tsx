"use client"

import Image from "next/image"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { EmailCodeField } from "@/components/auth/email-code-field"
import type { InvitationPreview } from "@/types/invitation"

const ROLE_LABEL: Record<string, string> = { owner: "propietario", admin: "administrador", member: "miembro" }

function roleLabel(role: string): string {
    return ROLE_LABEL[role.toLowerCase()] ?? role.toLowerCase()
}

const CODE_FORM_ID = "invitation-code-form"

/**
 * Desde dónde llega la persona:
 * - `guest`: todavía no inició sesión.
 * - `same-email`: su sesión usa el correo al que llegó la invitación.
 * - `other-email`: su sesión usa otro correo; unirse implica asociar el correo invitado a su cuenta.
 */
export type InvitationSession = "guest" | "same-email" | "other-email"

export type InvitationView =
    | { kind: "loading" }
    | { kind: "invalid" }
    | { kind: "expired"; inviterName: string }
    | { kind: "used" }
    | { kind: "ready"; preview: InvitationPreview; session: InvitationSession; sessionEmail?: string }

/** Código que llega al correo de la invitación: crea la cuenta (o entra a la que ya existe) sin salir del modal. */
export interface InvitationCodeStep {
    email: string
    code: string
    onCodeChange: (value: string) => void
    onResend: () => void
    resending?: boolean
    errorMessage?: string | null
    canSubmit: boolean
    submitting: boolean
    onSubmit: () => void
    onBack: () => void
}

interface InvitationCardProps {
    view: InvitationView
    /** Hay una petición en curso (aceptar). */
    busy?: boolean
    /** Mensaje de error de la última acción. */
    errorMessage?: string | null
    /** Cuando está presente, el modal muestra el paso del código en lugar de la invitación. */
    codeStep?: InvitationCodeStep
    /** Acción principal: unirse (sin sesión, empieza por crear la cuenta con el código). */
    onJoin: () => void
    /** «Ahora no» y también salir de los estados sin invitación válida. */
    onLater: () => void
    /** Entrar con una cuenta que usa otro correo (la página de inicio de sesión). */
    onOtherAccount: () => void
}

/**
 * Modal de invitación a un espacio. Misma composición que la tarjeta de bienvenida del onboarding:
 * logo, un mensaje corto y una sola acción principal.
 */
export function InvitationCard({ view, busy = false, errorMessage, codeStep, onJoin, onLater, onOtherAccount }: InvitationCardProps) {
    const verifying = view.kind === "ready" && codeStep !== undefined

    return (
        <Dialog open onOpenChange={(open) => !open && !busy && (codeStep ? codeStep.onBack() : onLater())}>
            <DialogContent
                showCloseButton={false}
                showGlow
                onInteractOutside={(event) => event.preventDefault()}
                className="h-[28rem] sm:max-w-md"
            >
                {verifying ? (
                    <CodeBody view={view} codeStep={codeStep} />
                ) : (
                    <Body view={view} busy={busy} errorMessage={errorMessage} onJoin={onJoin} onLater={onLater} onOtherAccount={onOtherAccount} />
                )}
            </DialogContent>
        </Dialog>
    )
}

function Logo() {
    return <Image src="/LogoLenioSVG.svg" alt="" width={56} height={56} priority className="mx-auto" />
}

function CodeBody({ view, codeStep }: { view: InvitationView; codeStep?: InvitationCodeStep }) {
    if (view.kind !== "ready" || !codeStep) return null

    return (
        <>
            <DialogHeader className="items-center gap-3 text-center">
                <Logo />
                <DialogTitle className="text-lg font-semibold">Confirma tu correo</DialogTitle>
                <DialogDescription>
                    Con este código creamos tu cuenta y te unimos a <span className="font-medium text-foreground">{view.preview.workspaceName}</span>.
                </DialogDescription>
            </DialogHeader>

            <form
                id={CODE_FORM_ID}
                onSubmit={(event) => {
                    event.preventDefault()
                    if (codeStep.canSubmit) codeStep.onSubmit()
                }}
                className="flex flex-1 flex-col justify-center gap-3"
            >
                <EmailCodeField
                    email={codeStep.email}
                    code={codeStep.code}
                    onCodeChange={codeStep.onCodeChange}
                    onResend={codeStep.onResend}
                    resending={codeStep.resending}
                />
                {codeStep.errorMessage && (
                    <p role="alert" className="text-xs text-destructive">
                        {codeStep.errorMessage}
                    </p>
                )}
            </form>

            <DialogFooter>
                <Button variant="outline" onClick={codeStep.onBack} disabled={codeStep.submitting}>
                    Volver
                </Button>
                <Button type="submit" form={CODE_FORM_ID} disabled={!codeStep.canSubmit} className="gap-2">
                    {codeStep.submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                    Verificar y unirme
                </Button>
            </DialogFooter>
        </>
    )
}

function Body({
    view,
    busy,
    errorMessage,
    onJoin,
    onLater,
    onOtherAccount,
}: Required<Pick<InvitationCardProps, "busy" | "onJoin" | "onLater" | "onOtherAccount">> & Pick<InvitationCardProps, "view" | "errorMessage">) {
    if (view.kind === "loading") {
        return (
            <>
                <DialogHeader className="sr-only">
                    <DialogTitle>Invitación a un espacio</DialogTitle>
                    <DialogDescription>Estamos abriendo tu invitación.</DialogDescription>
                </DialogHeader>
                <div className="flex flex-1 flex-col items-center justify-center gap-4">
                    <Logo />
                    <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
                </div>
                <DialogFooter className="invisible">
                    <Button variant="outline" tabIndex={-1}>
                        Ahora no
                    </Button>
                </DialogFooter>
            </>
        )
    }

    if (view.kind !== "ready") {
        const content = {
            invalid: {
                title: "Esta invitación no es válida",
                description: "El enlace no existe o ya no funciona. Pídele a quien te invitó que te envíe uno nuevo.",
            },
            expired: {
                title: "Esta invitación venció",
                description: `Pídele a ${view.kind === "expired" ? view.inviterName : "quien te invitó"} que te envíe una nueva.`,
            },
            used: {
                title: "Esta invitación ya se usó",
                description: "Ya fue aceptada o cancelada. Si crees que es un error, pide una nueva.",
            },
        }[view.kind]

        return (
            <>
                <DialogHeader className="items-center gap-3 text-center">
                    <Logo />
                    <DialogTitle className="text-lg font-semibold">{content.title}</DialogTitle>
                    <DialogDescription>{content.description}</DialogDescription>
                </DialogHeader>
                <div className="flex-1" />
                <DialogFooter>
                    <Button onClick={onLater}>Ir a Lenio</Button>
                </DialogFooter>
            </>
        )
    }

    const { preview, session, sessionEmail } = view
    const linking = session === "other-email"

    return (
        <>
            <DialogHeader className="items-center gap-3 text-center">
                <Logo />
                <DialogTitle className="text-lg font-semibold">{preview.inviterName} te ha invitado a su espacio</DialogTitle>
                <DialogDescription>
                    Te sumas a <span className="font-medium text-foreground">{preview.workspaceName}</span> en Lenio como {roleLabel(preview.roleOffered)}.
                </DialogDescription>
            </DialogHeader>

            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                {session === "guest" && (
                    <>
                        <p className="text-xs text-muted-foreground">
                            La invitación llegó a <span className="font-medium text-foreground">{preview.email}</span>. Te enviamos un código a ese correo para crear tu cuenta, o para entrar si ya la tienes.
                        </p>
                        <Button variant="link" size="sm" onClick={onOtherAccount} disabled={busy}>
                            Ya tengo cuenta con otro correo
                        </Button>
                    </>
                )}
                {linking && (
                    <p className="text-xs text-muted-foreground">
                        La invitación es para <span className="font-medium text-foreground">{preview.email}</span> y tu sesión usa{" "}
                        <span className="font-medium text-foreground">{sessionEmail}</span>. Al unirte, asociamos ese correo a tu cuenta.
                    </p>
                )}
                {errorMessage && (
                    <p role="alert" className="text-xs text-destructive">
                        {errorMessage}
                    </p>
                )}
            </div>

            <DialogFooter>
                <Button variant="outline" onClick={onLater} disabled={busy}>
                    Ahora no
                </Button>
                <Button onClick={onJoin} disabled={busy} className="gap-2">
                    {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                    {linking ? "Asociar mi cuenta y unirme" : session === "guest" ? "Crear mi cuenta y unirme" : "Unirme"}
                </Button>
            </DialogFooter>
        </>
    )
}
