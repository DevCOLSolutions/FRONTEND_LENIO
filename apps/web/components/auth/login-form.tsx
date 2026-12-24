"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, CircleHelp, Eye, EyeOff } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@workspace/ui/lib/utils"
import { Spinner } from "@workspace/ui/components/spinner"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useRequestOtp } from "@/hooks/auth/use-request-otp"
import { useEmailCode } from "@/hooks/auth/use-email-code"
import { useCompleteLogin, useLoginPassword } from "@/hooks/auth/use-login-password"
import { externalLinks } from "@/lib/links"
import { PASSWORD_LOGIN_ENABLED } from "@/lib/auth-features"
import { GOOGLE_CLIENT_ID } from "@/lib/google-identity"
import { useGoogleLogin } from "@/hooks/auth/use-google-login"
import { getApiErrorMessage } from "@/lib/api/translator"
import { getPendingInvitation, invitationPath } from "@/lib/invitations/pending-invitation"
import { isTwoFactorChallenge, type AuthResponse, type TwoFactorChallenge } from "@/types/auth"
import { TwoFactorStep } from "./two-factor-step"
import { ForgotPasswordStep } from "./forgot-password-step"
import { EmailCodeField } from "./email-code-field"
import { ChatGptIcon, ClaudeIcon, GoogleIcon, MicrosoftIcon } from "./provider-icons"

type AuthMode = "otp" | "password"

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const router = useRouter()
  const t = useTranslations("auth")

  // Lo principal es el código por correo; la contraseña queda como opción discreta
  const [mode, setMode] = useState<AuthMode>("otp")
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null)
  const [forgot, setForgot] = useState(false)

  const requestOtp = useRequestOtp()
  const loginPassword = useLoginPassword()
  const completeLogin = useCompleteLogin()
  const googleLogin = useGoogleLogin()
  const emailCode = useEmailCode({ email, onVerified: goAfterLogin, onSecondFactor: setChallenge })

  /** Lleva al usuario a onboarding o a su espacio de inicio (el servidor ya respeta el que eligió). */
  function goAfterLogin(res: AuthResponse) {
    completeLogin(res)
    // Si llegó desde una invitación, vuelve al modal para aceptarla antes del onboarding.
    const pendingInvitation = getPendingInvitation()
    if (pendingInvitation) {
      router.replace(invitationPath(pendingInvitation))
      return
    }
    if (!res.isOnboarded) {
      router.replace("/onboarding")
      return
    }
    router.replace(res.primaryWorkspaceId ? `/w/${res.primaryWorkspaceId}` : "/")
  }

  function switchMode(next: AuthMode) {
    setMode(next)
    setStep(1)
    emailCode.reset()
    setErrorMessage(null)
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    try {
      await requestOtp.mutateAsync({ email })
      setStep(2)
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, t("errors.sendOtp")))
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    await emailCode.submit()
  }

  async function handleGoogle() {
    setErrorMessage(null)
    try {
      const result = await googleLogin.mutateAsync()
      if (isTwoFactorChallenge(result)) setChallenge(result)
      else goAfterLogin(result)
    } catch (err) {
      // Cerrar el popup no es un error
      if (err instanceof Error && err.message === "popup_closed") return
      setErrorMessage(getApiErrorMessage(err, "No pudimos entrar con Google. Inténtalo de nuevo."))
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    try {
      setChallenge(await loginPassword.mutateAsync({ email, password }))
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, "Credenciales inválidas. Verifica tu correo y contraseña."))
    }
  }

  const inCodeStep = mode === "otp" && step === 2
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
  const showProviders = !challenge && !forgot && !inCodeStep

  const body = challenge ? (
    <TwoFactorStep
      challenge={challenge}
      onSuccess={goAfterLogin}
      onBack={() => {
        setChallenge(null)
        setPassword("")
        setStep(1)
        emailCode.reset()
        setErrorMessage(null)
      }}
    />
  ) : forgot ? (
    <ForgotPasswordStep initialEmail={email} onDone={() => setForgot(false)} onBack={() => setForgot(false)} />
  ) : mode === "otp" && step === 1 ? (
    <form onSubmit={handleSendOtp}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">{t("form.email")}</FieldLabel>
          <Input id="email" type="email" placeholder={t("form.emailPlaceholder")} required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        <Field>
          <Button type="submit" disabled={!emailValid || requestOtp.isPending}>
            {requestOtp.isPending ? <Spinner /> : t("sendCode")}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  ) : inCodeStep ? (
    <form onSubmit={handleVerifyOtp}>
      <FieldGroup>
        <EmailCodeField email={email} code={emailCode.code} onCodeChange={emailCode.setCode} onResend={emailCode.resend} resending={emailCode.isResending} />
        {emailCode.errorMessage && <p className="text-sm text-destructive">{emailCode.errorMessage}</p>}
        <Field>
          <Button type="submit" disabled={!emailCode.canSubmit}>
            {emailCode.isVerifying ? <Spinner /> : t("otp.submit")}
          </Button>
        </Field>
        <button
          type="button"
          onClick={() => switchMode("otp")}
          className="flex w-fit items-center gap-1.5 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Cambiar de correo
        </button>
      </FieldGroup>
    </form>
  ) : (
    <form onSubmit={handlePasswordLogin}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">{t("form.email")}</FieldLabel>
          <Input id="email" type="email" placeholder={t("form.emailPlaceholder")} required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">{t("form.password")}</FieldLabel>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              className="pr-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              <span className="sr-only">{showPassword ? t("hidePassword") : t("showPassword")}</span>
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setForgot(true)}
            className="w-fit text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t("forgotPassword")}
          </button>
        </Field>
        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        <Field>
          <Button type="submit" disabled={!emailValid || !password || loginPassword.isPending}>
            {loginPassword.isPending ? <Spinner /> : t("form.signIn")}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )

  return (
    <div className={cn("flex flex-col gap-8", className)} {...props}>
      {/* Encabezado fijo */}
      <div className="space-y-3">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{t("heading")}</h1>
          <p className="min-h-10 text-sm text-muted-foreground">
            {mode === "otp" ? t("headingHint") : t("headingHintPassword")}{" "}
            <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={t("whyNoPasswordLabel")} className="inline-flex translate-y-0.5 text-muted-foreground/50 transition-colors hover:text-muted-foreground">
                  <CircleHelp className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-xs text-pretty">
                {t("whyNoPassword")}
              </TooltipContent>
            </Tooltip>
            </TooltipProvider>
          </p>
        </div>
      </div>

      {/* Cuerpo: alto fijo para que no salte al cambiar de forma de ingreso */}
      <div className="flex h-[26rem] flex-col gap-4">
        <div className="flex flex-col gap-5">
          {body}
          {PASSWORD_LOGIN_ENABLED && !challenge && !forgot && !inCodeStep && (
            <button
              type="button"
              onClick={() => switchMode(mode === "otp" ? "password" : "otp")}
              className="w-fit text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {mode === "otp" ? t("usePassword") : t("useCode")}
            </button>
          )}
        </div>

        {showProviders && (
          <div className="mt-auto flex flex-col gap-4">
            <FieldSeparator>{t("o")}</FieldSeparator>
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: "Google", Icon: GoogleIcon },
                { name: "Microsoft", Icon: MicrosoftIcon },
                { name: "ChatGPT", Icon: ChatGptIcon },
                { name: "Claude", Icon: ClaudeIcon },
              ].map(({ name, Icon }) => {
                // Google ya funciona si está configurado; los demás llegan después
                const active = name === "Google" && Boolean(GOOGLE_CLIENT_ID)
                return (
                  <Button
                    key={name}
                    type="button"
                    variant="secondary"
                    disabled={!active || googleLogin.isPending}
                    onClick={active ? handleGoogle : undefined}
                    className="h-12"
                    title={active ? name : `${name} · ${t("comingSoon")}`}
                  >
                    {name === "Google" && googleLogin.isPending ? <Spinner className="size-6" /> : <Icon className="size-6" />}
                    <span className="sr-only">{name}</span>
                  </Button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pie fijo */}
      <FieldDescription className="text-xs leading-snug [&_a]:text-primary">
        {t.rich("legal.continue", {
          termsLink: (chunks) => (
            <a href={externalLinks.ceti.terms} target="_blank" rel="noopener noreferrer">
              {chunks}
            </a>
          ),
          privacyLink: (chunks) => (
            <a href={externalLinks.ceti.privacy} target="_blank" rel="noopener noreferrer">
              {chunks}
            </a>
          ),
        })}
      </FieldDescription>
    </div>
  )
}
