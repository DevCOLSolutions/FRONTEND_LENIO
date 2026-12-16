import { LoginForm } from "@/components/auth/login-form"
import { GuestGuard } from "@/components/auth/guest-guard"
import { AuthHero } from "@/components/auth/auth-hero"
import { AuthFooter } from "@/components/auth/auth-footer"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta")

  return {
    title: t("loginTitle"),
  }
}

export default async function AuthPage() {
  const t = await getTranslations("auth")

  return (
    <GuestGuard>
      <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted/30 p-4 md:p-6">
        <div className="grid w-full max-w-5xl gap-3 rounded-lg bg-card p-3 shadow-sm md:grid-cols-2">
          <AuthHero title={t("heroTitle")} />
          <div className="flex flex-col justify-center px-3 py-6 sm:px-10 md:py-8">
            <LoginForm />
          </div>
        </div>
        <AuthFooter />
      </div>
    </GuestGuard>
  )
}
