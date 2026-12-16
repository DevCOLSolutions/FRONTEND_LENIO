"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, CircleHelp, Eye, EyeOff, RefreshCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { cn } from "@workspace/ui/lib/utils"
import { Spinner } from "@workspace/ui/components/spinner"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldSeparator } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useRequestOtp } from "@/hooks/auth/use-request-otp"
import { useVerifyOtp } from "@/hooks/auth/use-verify-otp"
import { useCompleteLogin, useLoginPassword } from "@/hooks/auth/use-login-password"
import { externalLinks } from "@/lib/links"
import { PASSWORD_LOGIN_ENABLED } from "@/lib/auth-features"
import { GOOGLE_CLIENT_ID } from "@/lib/google-identity"
import { useGoogleLogin } from "@/hooks/auth/use-google-login"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { AuthResponse, TwoFactorChallenge } from "@/types/auth"
import { TwoFactorStep } from "./two-factor-step"
import { ForgotPasswordStep } from "./forgot-password-step"
import { OtpCodeInput } from "./otp-code-input"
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
  const [code, setCode] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null)
  const [forgot, setForgot] = useState(false)

  const requestOtp = useRequestOtp()
  const verifyOtp = useVerifyOtp()
  const loginPassword = useLoginPassword()
  const completeLogin = useCompleteLogin()
  const googleLogin = useGoogleLogin()

  /** Lleva al usuario a onboarding o a su espacio de inicio (el servidor ya respeta el que eligió). */
  function goAfterLogin(res: AuthResponse) {
    completeLogin(res)
    if (!res.isOnboarded) {
      router.replace("/onboarding")
      return
    }
    router.replace(res.primaryWorkspaceId ? `/w/${res.primaryWorkspaceId}` : "/")
  }

  function switchMode(next: AuthMode) {
    setMode(next)
    setStep(1)
    setCode("")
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
    setErrorMessage(null)
    try {
      goAfterLogin(await verifyOtp.mutateAsync({ email, code }))
    } catch (err) {
      setErrorMessage(getApiErrorMessage(err, t("errors.invalidOtp")))
    }
  }

  async function handleGoogle() {
    setErrorMessage(null)
    try {
      goAfterLogin(await googleLogin.mutateAsync())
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
        <p className="text-sm text-muted-foreground">{t.rich("otp.sentTo", { email, primary: (chunks) => <span className="text-primary">{chunks}</span> })}</p>
        <Field>
          <div className="mb-1 flex items-center justify-between">
            <FieldLabel htmlFor="otp-verification">{t("otp.label")}</FieldLabel>
            <Button variant="outline" size="xs" type="button" disabled={requestOtp.isPending} onClick={() => requestOtp.mutate(email)}>
              <RefreshCwIcon className="h-3.5 w-3.5" />
              {requestOtp.isPending ? t("otp.resending") : t("otp.resend")}
            </Button>
          </div>
          <OtpCodeInput id="otp-verification" value={code} onChange={setCode} autoFocus />
        </Field>
        {errorMessage && <p className="text-sm text-destructive">{errorMessage}</p>}
        <Field>
          <Button type="submit" disabled={code.length < 6 || verifyOtp.isPending}>
            {verifyOtp.isPending ? <Spinner /> : t("otp.submit")}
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
