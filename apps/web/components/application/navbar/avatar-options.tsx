"use client"

import Link from "next/link"
import { useState } from "react"
import { useParams } from "next/navigation"
import { useTheme } from "next-themes"
import { ArrowUpRight, ChevronDown, CircleUser, LogOut, UserCog, Monitor, Moon, Sun, Trash2, UsersRound } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { useLenioApps } from "@/components/application/sidebar/more-apps-menu"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { useLogout } from "@/hooks/auth/use-logout"
import { useMe } from "@/hooks/auth/use-me"
import { AccountModal } from "@/components/application/account/account-modal"
import type { AccountSectionId } from "@/components/application/account/account-sections"

const THEMES = [
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Oscuro", icon: Moon },
    { value: "system", label: "Automático", icon: Monitor },
]

const itemClass = "flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-sm text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

function SectionLabel({ children }: { children: React.ReactNode }) {
    return <p className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">{children}</p>
}

/** Menú de la persona: arriba su nombre y correo; abajo, su cuenta (un tercio) y las apps, el tema y el plan (dos tercios). */
const AvatarOptions = () => {
    const user = useAuthStore((s) => s.user)
    const { data: me } = useMe()
    const { nanoId } = useParams<{ nanoId: string }>()
    const apps = useLenioApps()
    const logout = useLogout()
    const { theme, setTheme } = useTheme()
    const [accountOpen, setAccountOpen] = useState(false)
    const [accountSection, setAccountSection] = useState<AccountSectionId>("profile")
    const openAccount = (section: AccountSectionId) => {
        setAccountSection(section)
        setAccountOpen(true)
    }

    async function handleLogout() {
        await logout.mutateAsync()
    }

    const base = `/w/${nanoId}`
    // Quien administra el espacio va a la papelera general (años, clases, tareas y archivos); los demás, a la de sus archivos.
    const role = useWorkspaceStore((s) => s.active?.myRole)
    const trashHref = canManageAcademicYears(role) ? `${base}/settings/trash` : `${base}/repository/trash`
    // Perfil y Cuenta abren el mismo modal, en su opción
    const account: { label: string; icon: typeof CircleUser; href?: string; onSelect?: () => void }[] = [
        { label: "Mi perfil", icon: CircleUser, onSelect: () => openAccount("profile") },
        { label: "Cuenta", icon: UserCog, onSelect: () => openAccount("security") },
        { label: "Papelera", href: trashHref, icon: Trash2 },
        { label: "Equipos", href: `${base}/teams`, icon: UsersRound },
    ]
    const initial = user?.name?.charAt(0).toUpperCase()

    return (
        <>
        <Popover>
            <PopoverTrigger asChild>
                <button type="button" aria-label="Menú de tu cuenta" className="flex cursor-pointer items-center gap-1.5 rounded-lg py-1 pr-1 pl-1 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="size-9">
                        <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                    <ChevronDown size={15} className="text-muted-foreground" />
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={6} className="w-fit max-w-[calc(100vw-1rem)] gap-0 p-0 shadow-2xl ring-1 ring-foreground/15">
                <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                    <Avatar size="lg">
                        <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-[auto_auto]">
                    {/* 1/3: la cuenta */}
                    <div className="flex flex-col gap-0.5 border-r border-border p-2">
                        <SectionLabel>Mi cuenta</SectionLabel>
                        {account.map((item) => (
                            <PopoverClose asChild key={item.label}>
                                {item.href ? (
                                    <Link href={item.href} className={itemClass}>
                                        <item.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                        {item.label}
                                    </Link>
                                ) : (
                                    <button type="button" onClick={item.onSelect} className={itemClass}>
                                        <item.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                        {item.label}
                                    </button>
                                )}
                            </PopoverClose>
                        ))}
                        <button type="button" onClick={handleLogout} disabled={logout.isPending} className={cn(itemClass, "mt-auto text-destructive hover:bg-destructive/10")}>
                            <LogOut className="size-4 shrink-0" aria-hidden="true" />
                            {logout.isPending ? "Cerrando…" : "Cerrar sesión"}
                        </button>
                    </div>

                    {/* 2/3: apps, tema y plan */}
                    <div className="flex flex-col justify-between gap-3 p-3">
                        <div>
                            <SectionLabel>Apps de Lenio</SectionLabel>
                            <div className="flex flex-wrap gap-1 px-1">
                                {apps.map((app) => (
                                    <Tooltip key={app.key}>
                                        <TooltipTrigger asChild>
                                            <PopoverClose asChild>
                                                <Link href={`${base}/${app.path}`} aria-label={app.label} className="flex size-11 items-center justify-center rounded-lg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
                                                    <app.icon className="size-7" aria-hidden="true" />
                                                </Link>
                                            </PopoverClose>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom">{app.label}</TooltipContent>
                                    </Tooltip>
                                ))}
                            </div>
                        </div>

                        <div>
                            <SectionLabel>Tema</SectionLabel>
                            <div className="flex gap-2" role="group" aria-label="Tema">
                                {THEMES.map((item) => (
                                    <Button key={item.value} type="button" size="icon" variant={theme === item.value ? "secondary" : "outline"} aria-pressed={theme === item.value} aria-label={item.label} title={item.label} onClick={() => setTheme(item.value)}>
                                        <item.icon />
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <SectionLabel>Tu plan</SectionLabel>
                            <div className="flex w-fit max-w-full items-center gap-4 rounded-lg border border-border px-3 py-2">
                                <div className="leading-tight">
                                    <p className="text-sm font-medium text-foreground">{me?.plan ? `Lenio ${me.plan.tier}` : "Tu plan"}</p>
                                    <p className="text-xs text-muted-foreground">{me?.plan?.status ?? ""}</p>
                                </div>
                                <PopoverClose asChild>
                                    <Button type="button" size="sm" onClick={() => openAccount("billing")}>
                                        Mejorar
                                        <ArrowUpRight />
                                    </Button>
                                </PopoverClose>
                            </div>
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
        <AccountModal open={accountOpen} onOpenChange={setAccountOpen} section={accountSection} onSectionChange={setAccountSection} />
        </>
    )
}

export default AvatarOptions
