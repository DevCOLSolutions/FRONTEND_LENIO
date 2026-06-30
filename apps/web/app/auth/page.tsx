import { LoginForm } from "@/components/auth/login-form"
import { FieldDescription } from "@workspace/ui/components/field"
import Image from "next/image"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Iniciar sesión en Lenio",
}
export default function AuthPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-4 mb-8">
          <Image src="/LogoLenioSVG.svg" alt="Lenio" width={56} height={56} />
          <div>
            <h1 className="text-xl font-bold ">Tu espacio de trabajo para <br />la educación. 👋</h1>
            <FieldDescription className=" -mt-4">
              Ingresa a tu cuenta de <a href="https://lenio.com.co" target="_blank" className="">Lenio</a>.
            </FieldDescription>
          </div>
        </div>
        <div className="">
          <LoginForm />
        </div>

      </div>
    </div>
  )
}
