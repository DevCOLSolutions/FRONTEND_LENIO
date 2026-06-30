import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { ChevronDown, CircleUser, CreditCard, DollarSign, LogOut, Settings, Sparkles } from 'lucide-react'
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useAuthStore } from "@/store/auth-store"
import { useRouter } from "next/navigation"
import { useLogout } from "@/hooks/auth/use-logout"

const AvatarOptions = () => {
    const user = useAuthStore((s) => s.user)
    const router = useRouter()
    const logout = useLogout()

    async function handleLogout() {
        await logout.mutateAsync()
        router.replace("/auth")
    }
    return (
        <div className='flex items-center gap-2 cursor-pointer hover:bg-muted/40  py-1 rounded-md'>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <div className='flex items-center gap-2'>
                        <Avatar>

                            <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <ChevronDown size={15} className='text-muted-foreground' />
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="bottom" sideOffset={5} align="end" className='w-48'>
                    <DropdownMenuGroup>
                        <DropdownMenuItem className='cursor-default! flex  items-start gap-3 leading-none'>
                            <Avatar>

                                <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className='truncate'>
                                <p className="font-medium truncate">{user?.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                            </div>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
                        <DropdownMenuItem ><CircleUser /> Perfil</DropdownMenuItem>
                        <DropdownMenuItem ><CreditCard /> Suscripción</DropdownMenuItem>
                        <DropdownMenuItem ><Settings /> Configuración</DropdownMenuItem>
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