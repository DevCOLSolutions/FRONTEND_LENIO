import { LoginForm } from "@/components/auth/login-form"
import { GuestGuard } from "@/components/auth/guest-guard"
import { FieldDescription } from "@workspace/ui/components/field"
import Image from "next/image"
import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { externalLinks } from "@/lib/links"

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
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-center gap-4 mb-8">
            <Image src="/LogoLenioSVG.svg" alt="Lenio" width={56} height={56} />
            <div>
              <h1 className="text-xl font-bold">{t("title")} 👋</h1>
              <FieldDescription className="-mt-4">
                {t.rich("subtitle", {
                  lenio: (chunks) => (
                    <a
                      href={externalLinks.lenio.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className=""
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </FieldDescription>
            </div>
          </div>
          <div>
            <LoginForm />
          </div>
        </div>
      </div>
    </GuestGuard>
  )
}
