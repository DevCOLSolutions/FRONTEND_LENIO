"use client"

import Image from "next/image"
import { X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { ACCOUNT_SECTIONS, type AccountSectionId } from "./account-sections"
import { AiPrivacyPanel } from "./ai-privacy-panel"
import { BillingPanel } from "./billing-panel"
import { DevicesPanel } from "./devices-panel"
import { PasswordsPanel } from "./passwords-panel"
import { ProfilePanel } from "./profile-panel"
import { SecurityPanel } from "./security-panel"
import { EmailsPanel } from "./emails-panel"

interface AccountModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    section: AccountSectionId
    onSectionChange: (section: AccountSectionId) => void
}

const PANELS: Record<AccountSectionId, React.ReactNode> = {
    profile: <ProfilePanel />,
    security: <SecurityPanel />,
    devices: <DevicesPanel />,
    passwords: <PasswordsPanel />,
    emails: <EmailsPanel />,
    ai: <AiPrivacyPanel />,
    billing: <BillingPanel />,
}

/** Modal de la cuenta: logo de Lenio con su difuminado, menú a la izquierda y el contenido de cada opción a la derecha. */
export function AccountModal({ open, onOpenChange, section, onSectionChange }: AccountModalProps) {
    const current = ACCOUNT_SECTIONS.find((s) => s.id === section)!

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showGlow
                showCloseButton={false}
                className="flex h-[min(40rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-4xl"
            >
                <DialogTitle className="sr-only">Tu cuenta</DialogTitle>
                <aside className="hidden w-72 shrink-0 flex-col gap-8 border-r border-border bg-muted/30 p-6 md:flex">
                    <div className="flex items-center gap-2">
                        <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                        <span className="font-heading text-lg font-semibold">Lenio</span>
                    </div>
                    <div className="space-y-1">
                        <h2 className="text-lg font-semibold text-foreground">Tu cuenta</h2>
                        <p className="text-sm text-muted-foreground">Tus datos y tu acceso a Lenio.</p>
                    </div>
                    <nav aria-label="Opciones de la cuenta" className="flex flex-col gap-1">
                        {ACCOUNT_SECTIONS.map(({ id, label, icon: Icon }) => (
                            <Button
                                key={id}
                                type="button"
                                variant={section === id ? "secondary" : "ghost"}
                                aria-current={section === id ? "page" : undefined}
                                onClick={() => onSectionChange(id)}
                                className={cn("h-10 w-full justify-start gap-3 px-3 text-sm font-normal", section !== id && "text-muted-foreground")}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span className="truncate">{label}</span>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <div className="relative flex min-w-0 flex-1 flex-col">
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => onOpenChange(false)} title="Cerrar (Esc)" className="absolute top-3 right-3 z-10 text-muted-foreground">
                        <X className="size-4" />
                        <span className="sr-only">Cerrar</span>
                    </Button>

                    {/* En pantallas pequeñas el menú pasa a una fila arriba */}
                    <nav aria-label="Opciones de la cuenta" className="flex gap-1 overflow-x-auto border-b border-border px-4 py-3 pr-14 md:hidden">
                        {ACCOUNT_SECTIONS.map(({ id, label }) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onSectionChange(id)}
                                aria-current={section === id ? "page" : undefined}
                                className={cn("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm", section === id ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground")}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>

                    <main className="min-h-0 flex-1 overflow-y-auto px-6 py-8 sm:px-10">
                        <div className="mx-auto max-w-xl space-y-6">
                            <header className="space-y-1.5">
                                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{current.label}</h2>
                                <p className="text-sm text-muted-foreground">{current.description}</p>
                            </header>
                            {PANELS[section]}
                        </div>
                    </main>
                </div>
            </DialogContent>
        </Dialog>
    )
}
