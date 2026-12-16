import { PASSWORD_LOGIN_ENABLED } from "@/lib/auth-features"
import { CreditCard, Laptop, Mail, ShieldCheck, KeyRound, CircleUser, Sparkles, type LucideIcon } from "lucide-react"

export type AccountSectionId = "profile" | "security" | "devices" | "passwords" | "emails" | "ai" | "billing"

const ALL_ACCOUNT_SECTIONS: { id: AccountSectionId; label: string; description: string; icon: LucideIcon }[] = [
    { id: "profile", label: "Perfil", description: "Tus datos en Lenio.", icon: CircleUser },
    { id: "security", label: "Seguridad y acceso", description: "Cómo entras a tu cuenta y qué la protege.", icon: ShieldCheck },
    { id: "devices", label: "Dispositivos", description: "Los dispositivos donde tienes la sesión abierta.", icon: Laptop },
    { id: "passwords", label: "Contraseñas", description: "Tu contraseña para iniciar sesión.", icon: KeyRound },
    { id: "emails", label: "Correos asociados", description: "Los correos electrónicos con los que puedes entrar a tu cuenta.", icon: Mail },
    { id: "ai", label: "IA y privacidad", description: "Qué datos usa IA de Lenio y cómo retirar tu autorización.", icon: Sparkles },
    { id: "billing", label: "Facturación", description: "Tu plan, tus pagos y tus facturas.", icon: CreditCard },
]

/** Opciones visibles del modal de cuenta: sin contraseña, la sección Contraseñas se oculta. */
export const ACCOUNT_SECTIONS = ALL_ACCOUNT_SECTIONS.filter((s) => PASSWORD_LOGIN_ENABLED || s.id !== "passwords")
