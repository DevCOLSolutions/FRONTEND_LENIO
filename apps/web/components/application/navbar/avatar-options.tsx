"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { ChevronDown, CircleUser, Inbox, LogOut, Monitor, Moon, Settings, Sun, Trash2, Users, UsersRound } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group"
import { useAuthStore } from "@/store/auth-store"
import { useLogout } from "@/hooks/auth/use-logout"
import { externalLinks } from "@/lib/links"

const THEMES = [
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Oscuro", icon: Moon },
    { value: "system", label: "Automático", icon: Monitor },
]

/** Menú de la persona: tarjeta con su cuenta, accesos en cuadrícula, tema y cierre de sesión. */
const AvatarOptions = () => {
    const user = useAuthStore((s) => s.user)
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId: string }>()
    const logout = useLogout()
    const { theme, setTheme } = useTheme()

    async function handleLogout() {
        try {
            await logout.mutateAsync()
        } finally {
            router.replace("/auth")
        }
    }

    const base = `/w/${nanoId}`
    const tiles = [
        { label: "Mi perfil", href: `${base}/settings`, icon: CircleUser },
        { label: "Ajustes", href: `${base}/settings`, icon: Settings },
        { label: "Equipos", href: `${base}/teams`, icon: UsersRound },
        { label: "Compartidos", href: `${base}/repository/shared`, icon: Users },
        { label: "Bandeja", href: `${base}/inbox`, icon: Inbox },
        { label: "Papelera", href: `${base}/repository/trash`, icon: Trash2 },
    ]
    const initial = user?.name?.charAt(0).toUpperCase()

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button type="button" aria-label="Menú de tu cuenta" className="flex cursor-pointer items-center gap-1.5 rounded-lg py-1 pr-1 pl-1 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="size-9">
                        <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                    <ChevronDown size={15} className="text-muted-foreground" />
                </button>
            </PopoverTrigger>
            <PopoverContent align="end" sideOffset={6} className="w-80 gap-3 p-3">
                <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
                    <Avatar size="lg">
                        <AvatarFallback>{initial}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 leading-tight">
                        <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                    {tiles.map((tile) => (
                        <PopoverClose asChild key={tile.label}>
                            <Link
                                href={tile.href}
                                className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-card px-1 py-3 text-center outline-none transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <tile.icon className="size-5 text-primary" aria-hidden="true" />
                                <span className="text-xs font-medium text-foreground">{tile.label}</span>
                            </Link>
                        </PopoverClose>
                    ))}
                </div>

                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">Apariencia</span>
                    <ToggleGroup type="single" value={theme ?? "system"} onValueChange={(value) => value && setTheme(value)} aria-label="Apariencia">
                        {THEMES.map((item) => (
                            <ToggleGroupItem key={item.value} value={item.value} aria-label={item.label} title={item.label}>
                                <item.icon />
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={handleLogout} disabled={logout.isPending}>
                        <LogOut />
                        {logout.isPending ? "Cerrando sesión…" : "Cerrar sesión"}
                    </Button>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <a href={externalLinks.ceti.terms} target="_blank" rel="noreferrer" className="hover:text-foreground">Términos</a>
                        <span aria-hidden="true">·</span>
                        <a href={externalLinks.ceti.privacy} target="_blank" rel="noreferrer" className="hover:text-foreground">Privacidad</a>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}

export default AvatarOptions
