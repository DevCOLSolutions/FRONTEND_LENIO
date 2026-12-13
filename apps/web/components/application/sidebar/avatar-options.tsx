import React from 'react'
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { ChevronsUpDown, CircleFadingArrowUp, CircleUser, Info, LogOut, Settings, SquareArrowOutUpRight } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useAuthStore } from "@/store/auth-store"
import { useRouter } from "next/navigation"
import { useLogout } from "@/hooks/auth/use-logout"
import Link from 'next/link'
import { externalLinks } from '@/lib/links'
import { useSidebarNavigation } from '@/hooks/workspace/sidebar/use-sidebar-navigation'
import { cn } from '@workspace/ui/lib/utils'

interface AvatarOptionsProps {
    isExpanded?: boolean
}

const AvatarOptions = ({ isExpanded = true }: AvatarOptionsProps) => {
    const user = useAuthStore((s) => s.user)
    const router = useRouter()
    const logout = useLogout()
    const { navigate } = useSidebarNavigation()

    async function handleLogout() {
        try {
            await logout.mutateAsync()
        } finally {
            router.replace("/auth")
        }
    }
    return (
        <div className="flex w-full items-center cursor-pointer hover:bg-sidebar-accent/50 text-sidebar-foreground/75 hover:text-sidebar-accent-foreground transition-all rounded-lg h-10">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="flex w-full items-center">
                        <div className="w-10 h-10 flex items-center justify-center shrink-0">
                            <Avatar className="size-7 shrink-0">
                                <AvatarFallback className="text-xs font-medium">
                                    {user?.name?.charAt(0) || "U"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                        <div className={cn(
                            "flex items-center justify-between flex-1 min-w-0 pr-2 transition-[opacity,transform] duration-200 ease-out",
                            isExpanded ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2 pointer-events-none w-0"
                        )}>
                            <div className="flex flex-col text-left leading-tight min-w-0 truncate">
                                <span className="text-xs font-medium truncate text-sidebar-foreground">{user?.name}</span>
                                <span className="text-[10px] text-muted-foreground truncate">{user?.email}</span>
                            </div>
                            <ChevronsUpDown size={15} className="text-muted-foreground shrink-0 ml-1.5" />
                        </div>
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="bottom" align="end">
                    <DropdownMenuGroup>
                        <DropdownMenuItem className='cursor-default! flex justify-center items-center leading-none'>
                            <Avatar className="size-9">
                                <AvatarFallback className="text-xs">
                                    {user?.name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div className='truncate'>
                                <p className="font-medium truncate">{user?.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                            </div>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                        <DropdownMenuItem ><CircleUser /> Perfil</DropdownMenuItem>
                        <DropdownMenuItem ><CircleFadingArrowUp /> Mejorar plan</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("settings")} className="cursor-pointer"><Settings /> Configuración</DropdownMenuItem>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger><Info /> Más información</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent sideOffset={10} align="end">
                                    <DropdownMenuLabel>Acerca de</DropdownMenuLabel>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.about} className='flex gap-1 justify-between w-full items-center'>Sobre CETI Team <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href={externalLinks.lenio.tutorials} className='flex gap-1 justify-between w-full items-center'>Tutoriales <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href="" className='flex gap-1 justify-between w-full items-center'>Atajos del teclado <DropdownMenuShortcut>ctrl+</DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Politicas de CETI Team</DropdownMenuLabel>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.terms} className='flex gap-1 justify-between w-full items-center'>Términos de servicio <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.privacy} className='flex gap-1 justify-between w-full items-center'>Política de privacidad <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate("settings/privacy")}>Sus opciones de privacidad <DropdownMenuShortcut></DropdownMenuShortcut></DropdownMenuItem>

                                </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                        </DropdownMenuSub>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            className="text-destructive"
                            onClick={handleLogout}
                            disabled={logout.isPending}
                        >
                            <LogOut /> {logout.isPending ? "Cerrando sesión..." : "Cerrar sesión"}
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

        </div>
    )
}

export default AvatarOptions