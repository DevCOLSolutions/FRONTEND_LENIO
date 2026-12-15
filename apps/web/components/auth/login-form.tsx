"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@workspace/ui/lib/utils"
import { Spinner } from "@workspace/ui/components/spinner"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { ArrowLeft, KeyRound, Mail, RefreshCwIcon } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@workspace/ui/components/input-otp"
import { useRequestOtp } from "@/hooks/auth/use-request-otp"
import { useVerifyOtp } from "@/hooks/auth/use-verify-otp"
import { useCompleteLogin, useLoginPassword } from "@/hooks/auth/use-login-password"
import { TwoFactorStep } from "./two-factor-step"
import { ForgotPasswordStep } from "./forgot-password-step"
import type { AuthResponse, TwoFactorChallenge } from "@/types/auth"
import { externalLinks } from "@/lib/links"
import { useTranslations } from "next-intl"
import { getApiErrorMessage, getApiErrorTitle } from "@/lib/api/translator"
import { sileo } from "sileo"

type AuthMode = "otp" | "password"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const t = useTranslations("auth")

  const [mode, setMode] = useState<AuthMode>("password")
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [challenge, setChallenge] = useState<TwoFactorChallenge | null>(null)
  const [forgot, setForgot] = useState(false)

  const requestOtp = useRequestOtp()
  const verifyOtp = useVerifyOtp()
  const loginPassword = useLoginPassword()
  const completeLogin = useCompleteLogin()

  /** Lleva al usuario a onboarding o a su espacio de inicio (el servidor ya respeta el que eligió). */
  function goAfterLogin(res: AuthResponse) {
    completeLogin(res)
    if (!res.isOnboarded) {
      router.replace("/onboarding")
      return
    }
    router.replace(res.primaryWorkspaceId ? `/w/${res.primaryWorkspaceId}` : "/")
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    try {
      await requestOtp.mutateAsync({ email })
      setStep(2)
    } catch (err) {
      const message = getApiErrorMessage(err, t("errors.sendOtp"))
      const title = getApiErrorTitle(err, "Error al enviar código")
      setErrorMessage(message)
      sileo.error({
        title,
        description: message,
        duration: 5000,
      })
    }
  }

  async function handleVerifyOtp() {
    setErrorMessage(null)
    try {
      const res = await verifyOtp.mutateAsync({ email, code })
      goAfterLogin(res)
    } catch (err) {
      const message = getApiErrorMessage(err, t("errors.invalidOtp"))

      setErrorMessage(message)
      sileo.error({
        title: "Código inválido",
        fill: "#171717",
        description: message,
        styles: {
          title: "text-white!",
          description: "text-white/75!",
        },
        duration: 8000,
      })
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)
    try {
      const res = await loginPassword.mutateAsync({ email, password })
      setChallenge(res)
    } catch (err) {
      const message = getApiErrorMessage(err, "Credenciales inválidas. Verifica tu correo y contraseña.")
      const title = getApiErrorTitle(err, "Error de autenticación")
      setErrorMessage(message)
      sileo.error({
        title,
        description: message,
        duration: 8000,
      })
    }
  }

  if (challenge) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <TwoFactorStep
          challenge={challenge}
          onSuccess={goAfterLogin}
          onBack={() => {
            setChallenge(null)
            setPassword("")
            setErrorMessage(null)
          }}
        />
      </div>
    )
  }

  if (forgot) {
    return (
      <div className={cn("flex flex-col gap-6", className)} {...props}>
        <ForgotPasswordStep initialEmail={email} onDone={() => setForgot(false)} onBack={() => setForgot(false)} />
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Selector de Modo: Contraseña vs OTP Passwordless */}
      <div className="flex rounded-lg bg-muted p-1 text-xs font-medium">
        <button
          type="button"
          onClick={() => {
            setMode("password")
            setStep(1)
            setErrorMessage(null)
          }}
          className={cn(
            "flex-1 py-1.5 text-center rounded-md transition-all flex items-center justify-center gap-1.5",
            mode === "password"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <KeyRound className="h-3.5 w-3.5" />
          Contraseña
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("otp")
            setStep(1)
            setErrorMessage(null)
          }}
          className={cn(
            "flex-1 py-1.5 text-center rounded-md transition-all flex items-center justify-center gap-1.5",
            mode === "otp"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Mail className="h-3.5 w-3.5" />
          Código OTP (Sin contraseña)
        </button>
      </div>

      {mode === "password" && (
        <form onSubmit={handlePasswordLogin}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">{t("form.email")}</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="profesor@ceti.edu.co"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="password">{t("form.password")}</FieldLabel>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setForgot(true)}
                className="w-fit text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </Field>

            {errorMessage && (
              <p className="text-sm text-destructive">{errorMessage}</p>
            )}

            <Field className="mb-2">
              <Button
                type="submit"
                disabled={loginPassword.isPending}
                className="bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white"
              >
                {loginPassword.isPending ? <Spinner /> : t("form.signIn")}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      )}

      {mode === "otp" && (
        <form onSubmit={step === 1 ? handleSendOtp : (e) => { e.preventDefault(); handleVerifyOtp() }}>
          <FieldGroup>
            {step === 1 && (
              <>
                <Field>
                  <FieldLabel htmlFor="email">{t("form.email")}</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="profesor@ceti.edu.co"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </Field>

                {errorMessage && (
                  <p className="text-sm text-destructive">{errorMessage}</p>
                )}

                <Field className="mb-2">
                  <Button
                    type="submit"
                    disabled={requestOtp.isPending}
                    className="bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white"
                  >
                    {requestOtp.isPending ? <Spinner /> : "Enviar código OTP"}
                  </Button>
                </Field>
              </>
            )}

            {step === 2 && (
              <>
                <Field>
                  <div className="flex gap-3 mb-1">
                    <Button
                      variant="link"
                      type="button"
                      className="cursor-pointer"
                      onClick={() => {
                        setStep(1)
                        setErrorMessage(null)
                      }}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <p className="text-sm text-muted-foreground -mt-1">
                      {t.rich("otp.sentTo", {
                        email,
                        primary: (chunks) => <span className="text-primary">{chunks}</span>,
                      })}
                    </p>
                  </div>
                </Field>

                <Field>
                  <div className="flex items-center justify-between mb-1">
                    <FieldLabel htmlFor="otp-verification">
                      {t("otp.label")}
                    </FieldLabel>
                    <Button
                      variant="outline"
                      size="xs"
                      type="button"
                      disabled={requestOtp.isPending}
                      onClick={() => requestOtp.mutate(email)}
                    >
                      <RefreshCwIcon className="h-3.5 w-3.5" />
                      {requestOtp.isPending ? t("otp.resending") : t("otp.resend")}
                    </Button>
                  </div>

                  <div className="flex items-center justify-center w-full">
                    <InputOTP
                      maxLength={6}
                      id="otp-verification"
                      required
                      className="w-full"
                      value={code}
                      onChange={(val) => setCode(val)}
                    >
                      <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                      </InputOTPGroup>
                      <InputOTPSeparator className="mx-2" />
                      <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                </Field>

                {errorMessage && (
                  <p className="text-sm text-destructive">{errorMessage}</p>
                )}

                <Field>
                  <Button
                    type="button"
                    className="w-fit !bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white"
                    disabled={code.length < 6 || verifyOtp.isPending}
                    onClick={handleVerifyOtp}
                  >
                    {verifyOtp.isPending ? <Spinner /> : t("otp.submit")}
                  </Button>
                </Field>
              </>
            )}
          </FieldGroup>
        </form>
      )}

      <FieldSeparator>{t("o")}</FieldSeparator>

      <Field className="grid gap-3 sm:grid-cols-2">
        <Button variant="outline" type="button">
          <svg viewBox="-3 0 262 262" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" fill="#000000" className="h-4 w-4"><path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"></path><path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"></path><path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"></path><path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"></path></svg>
          Google
        </Button>
        <Button variant="outline" type="button">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4"><rect x="17" y="17" width="10" height="10" fill="#FEBA08"></rect><rect x="5" y="17" width="10" height="10" fill="#05A6F0"></rect><rect x="17" y="5" width="10" height="10" fill="#80BC06"></rect><rect x="5" y="5" width="10" height="10" fill="#F25325"></rect></svg>
          Microsoft
        </Button>
      </Field>

      <FieldDescription className="text-center text-xs leading-snug">
        © {new Date().getFullYear()} Lenio, {t("legal.productOf")}{" "}
        <a href={externalLinks.ceti.website} target="_blank" rel="noopener noreferrer">
          CETI Team
        </a>.
        <br />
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