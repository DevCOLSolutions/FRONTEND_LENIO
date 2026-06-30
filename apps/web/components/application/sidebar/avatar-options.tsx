import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { ChevronDown, ChevronsUpDown, CircleFadingArrowUp, CircleUser, CreditCard, DollarSign, Info, LogOut, Settings, Sparkles, SquareArrowOutUpRight } from 'lucide-react'
import { Button } from "@workspace/ui/components/button"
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

const AvatarOptions = () => {
    const user = useAuthStore((s) => s.user)
    const router = useRouter()
    const logout = useLogout()
    const { navigate } = useSidebarNavigation()

    async function handleLogout() {
        await logout.mutateAsync()
        router.replace("/auth")
    }
    return (
        <div className='flex w-full items-center gap-2 cursor-pointer hover:bg-muted/40 py-2  rounded-md  '>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className="flex w-full gap-3 items-center justify-between">
                        <div className="flex gap-3">
                            <Avatar className="size-9">
                                <AvatarFallback className="text-xs">
                                    {user?.name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col text-left leading-tight">
                                <span className="text-sm font-medium truncate">{user?.name}</span>
                                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                            </div>
                        </div>
                        <ChevronsUpDown size={32} />
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="end" className='w-52'>
                    <DropdownMenuGroup>
                        <DropdownMenuItem className='cursor-default! flex justify-center items-center gap-2 leading-none'>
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
                        <DropdownMenuItem ><Settings /> Configuración</DropdownMenuItem>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger><Info /> Más información</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent className='w-56' sideOffset={10} align="end">
                                    <DropdownMenuLabel>Acerca de</DropdownMenuLabel>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.about} className='flex gap-1 justify-between w-full items-center'>Sobre CETI Team <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href={externalLinks.lenio.tutorials} className='flex gap-1 justify-between w-full items-center'>Tutoriales <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href="" className='flex gap-1 justify-between w-full items-center'>Atajos del teclado <DropdownMenuShortcut>ctrl+</DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Politicas de CETI Team</DropdownMenuLabel>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.terms} className='flex gap-1 justify-between w-full items-center'>Términos de servicio <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem><Link href={externalLinks.ceti.privacy} className='flex gap-1 justify-between w-full items-center'>Política de privacidad <DropdownMenuShortcut><SquareArrowOutUpRight /></DropdownMenuShortcut></Link></DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate("/settings/privacy")}>Sus opciones de privacidad <DropdownMenuShortcut></DropdownMenuShortcut></DropdownMenuItem>

                                </DropdownMenuSubContent>
                            </DropdownMenuPortal>
                        </DropdownMenuSub>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem
                            className="text-destructive cursor-pointer"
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