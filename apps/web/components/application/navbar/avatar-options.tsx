import React from 'react'
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { ChevronDown, CircleUser, CreditCard, LogOut, Settings } from 'lucide-react'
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
import { useSidebarNavigation } from "@/hooks/workspace/sidebar/use-sidebar-navigation"

const AvatarOptions = () => {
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
                <DropdownMenuContent side="bottom" sideOffset={5} align="end">
                    <DropdownMenuGroup>
                        <DropdownMenuItem className='cursor-default! flex items-start leading-none'>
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
                        <DropdownMenuItem onClick={() => navigate("settings")}><CircleUser /> Perfil</DropdownMenuItem>
                        <DropdownMenuItem><CreditCard /> Suscripción</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("settings")}><Settings /> Configuración</DropdownMenuItem>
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