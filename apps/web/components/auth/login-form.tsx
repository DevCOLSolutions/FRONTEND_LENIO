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
import { ArrowLeft, RefreshCwIcon } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@workspace/ui/components/input-otp"
import { useSendOtp } from "@/hooks/auth/use-send-otp"
import { useVerifyOtp } from "@/hooks/auth/use-verify-otp"
import { externalLinks } from "@/lib/links"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")

  const sendOtp = useSendOtp()
  const verifyOtp = useVerifyOtp()

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    await sendOtp.mutateAsync(email)
    setStep(2)
  }

  async function handleVerifyOtp() {
    const res = await verifyOtp.mutateAsync({ email, code })
    if (res.isNewUser) {
      router.replace("/onboarding")
      return
    }
    router.replace(`/w/${res.workspaceNanoId}/`)
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form className="mb-4" onSubmit={handleSendOtp}>
        <FieldGroup>
          {step === 1 && (
            <>
              <Field>
                <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              {sendOtp.isError && (
                <p className="text-sm text-destructive">
                  Error al enviar el código. Intenta de nuevo.
                </p>
              )}
              <Field className="mb-2">
                <Button type="submit" disabled={sendOtp.isPending}>
                  {sendOtp.isPending ? <Spinner /> : "Continuar"}
                </Button>
              </Field>
              <FieldSeparator className="mb-">O bien, ingresa con</FieldSeparator>
              <Field className="grid gap-3 sm:grid-cols-2">
                <Button variant="outline" type="button">
                  <svg viewBox="-3 0 262 262" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" fill="#000000"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"></path><path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"></path><path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"></path><path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"></path></g></svg>
                  Google
                </Button>
                <Button variant="outline" type="button">
                  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <rect x="17" y="17" width="10" height="10" fill="#FEBA08"></rect> <rect x="5" y="17" width="10" height="10" fill="#05A6F0"></rect> <rect x="17" y="5" width="10" height="10" fill="#80BC06"></rect> <rect x="5" y="5" width="10" height="10" fill="#F25325"></rect> </g></svg>
                  Microsoft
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
                    onClick={() => setStep(1)}
                  >
                    <ArrowLeft />
                  </Button>
                  <p className="text-sm text-muted-foreground -mt-1">
                    Hemos enviado un código de 6 dígitos al correo electrónico{" "}
                    <span className="text-primary">{email}</span>.
                  </p>
                </div>
              </Field>
              <Field>
                <div className="flex items-center justify-between mb-1">
                  <FieldLabel htmlFor="otp-verification">
                    Código de verificación
                  </FieldLabel>
                  <Button
                    variant="outline"
                    size="xs"
                    type="button"
                    disabled={sendOtp.isPending}
                    onClick={() => sendOtp.mutate(email)}
                  >
                    <RefreshCwIcon />
                    {sendOtp.isPending ? "Reenviando..." : "Reenviar código"}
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
              {verifyOtp.isError && (
                <p className="text-sm text-destructive">
                  Código inválido. Intenta de nuevo.
                </p>
              )}
              <Field>
                <Button
                  type="button"
                  className="w-fit"
                  disabled={code.length < 6 || verifyOtp.isPending}
                  onClick={handleVerifyOtp}
                >
                  {verifyOtp.isPending ? <Spinner /> : "Ingresar"}
                </Button>
              </Field>
            </>
          )}
        </FieldGroup>
      </form>

      <FieldDescription className="text-center text-xs leading-snug">
        © {new Date().getFullYear()} Lenio, un producto de{" "}
        <a href={externalLinks.ceti.website} target="_blank" rel="noopener noreferrer">
          CETI Team
        </a>.
        <br />
        Al continuar, aceptas los{" "}
        <a href={externalLinks.ceti.terms} target="_blank" rel="noopener noreferrer">
          Términos
        </a>{" "}
        y la{" "}
        <a href={externalLinks.ceti.privacy} target="_blank" rel="noopener noreferrer">
          Política de Privacidad
        </a>.
      </FieldDescription>
    </div>
  )
}