import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@workspace/ui/components/sidebar"
import {
    LayoutDashboard,
    CalendarDays,
    BookOpen,
    FolderOpen,
    MessageSquare,
    FileStack,
    Clock,
    Star,
    Settings,
    Plus,
    HelpCircle,
    StickyNote,
    MessageSquarePlus,
    MessageSquareMore,
    ArrowLeft,
    Sparkles,
    Search,
    ArrowUpRight,
} from "lucide-react"
import HeaderSidebar from "./header-sidebar"
import { useParams, usePathname, useRouter } from "next/navigation"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { useAuthStore } from "@/store/auth-store"
import { Button } from "@workspace/ui/components/button"
import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"

const navItems = [
    { label: "Inicio", icon: LayoutDashboard, path: "" },
    { label: "Agenda", icon: CalendarDays, path: "agenda" },
    { label: "Clases", icon: BookOpen, path: "clases" },
    { label: "Repositorio", icon: FolderOpen, path: "repositorio" },
    { label: "Mensajes", icon: MessageSquare, path: "mensajes" },
    { label: "Formatos ", icon: FileStack, path: "constructor" },
]

const quickItems = [
    { label: "Notas", icon: StickyNote, path: "repositorio?tipo=nota" },
    { label: "Recientes", icon: Clock, path: "repositorio?vista=recientes" },
    { label: "Favoritos", icon: Star, path: "repositorio?vista=favoritos" },
]

export function AppSidebar() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const pathname = usePathname()
    const user = useAuthStore((s) => s.user)

    const navigate = (path: string) => router.push(`/w/${nanoId}/${path}`)

    const isActive = (path: string) => {
        const full = `/w/${nanoId}/${path}`
        if (path === "") return pathname === `/w/${nanoId}`
        return pathname.startsWith(full)
    }

    const [mode, setMode] = useState<"nav" | "ai">("nav")

    return (
        <Sidebar collapsible="icon" variant="inset">
            <HeaderSidebar />
            <SidebarContent>

                {/* Botón crear */}
                <SidebarGroup>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <div className="flex gap-2">
                                <SidebarMenuButton
                                    onClick={() => { }}
                                    className="bg-white cursor-pointer font-medium flex-1 border justify-center"
                                >
                                    <Plus />
                                    <span className="group-data-[collapsible=icon]:hidden">Crear

                                    </span>
                                </SidebarMenuButton>
                                <Button
                                    size="icon"
                                    onClick={() => { }}
                                    variant="outline"
                                    className="bg-white cursor-pointer font-medium border group-data-[collapsible=icon]:hidden shrink-0"
                                >
                                    <Search />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setMode(mode === "nav" ? "ai" : "nav")}
                                    className={cn(
                                        "shrink-0 group-data-[collapsible=icon]:hidden",
                                        mode === "ai" && "bg-accent",
                                        mode === "nav" && "bg-gradient-to-l from-amber-500/20 to-transparent"
                                    )}
                                >
                                    {mode === "ai" ? (
                                        <ArrowLeft className="size-4" />
                                    ) : (
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Sparkles className="size-4 text-amber-500" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Asistente de IA</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    )}
                                </Button>
                            </div>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {/* Principal */}
                {mode === "nav" ? (
                    <>
                        <SidebarGroup>
                            <SidebarGroupLabel>Principal</SidebarGroupLabel>
                            <SidebarMenu>
                                {navItems.map((item) => (
                                    <SidebarMenuItem key={item.path}>
                                        <SidebarMenuButton
                                            onClick={() => navigate(item.path)}
                                            isActive={isActive(item.path)}
                                            className={cn(isActive(item.path) && "border ")}
                                        >
                                            <item.icon />
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>

                        {/* Accesos rápidos */}
                        <SidebarGroup>
                            <SidebarGroupLabel>Accesos rápidos</SidebarGroupLabel>
                            <SidebarMenu>
                                {quickItems.map((item) => (
                                    <SidebarMenuItem key={item.label}>
                                        <SidebarMenuButton
                                            onClick={() => navigate(item.path)}
                                            isActive={isActive(item.path)}
                                        >
                                            <item.icon />
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                    </>
                ) : (
                    <SidebarGroup>
                        <SidebarGroupLabel>Chats con IA</SidebarGroupLabel>
                        <SidebarMenu className="group-data-[collapsible=icon]:hidden">
                            <SidebarMenuItem>
                                <SidebarMenuButton className="text-muted-foreground">
                                    <MessageSquareMore />
                                    <span>Chat del 28 de junio</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton className="text-muted-foreground">
                                    <MessageSquareMore />
                                    <span>Planificación clase 7°</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>


            {/* Footer */}
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => navigate("configuracion")}>
                            <Settings />
                            <span>Configuración</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => { }}>
                            <HelpCircle />
                            <span>Centro de ayuda</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <div className="mt-4 rounded-lg border bg-gradient-to-br from-amber-50 to-transparent p-3 group-data-[collapsible=icon]:hidden">
                        <p className="text-xs font-medium">Estás en el plan gratuito</p>
                        <p className="text-xs text-muted-foreground mt-1">
                            Desbloquea funcionalidades de IA y más herramientas.
                        </p>
                        <Button size="xs" className="mt-2 w-full">
                            Mejorar plan <ArrowUpRight />
                        </Button>
                    </div>

                    <div className="mt-4">
                        <SidebarMenuButton className="h-12">
                            <Avatar className="size-9">
                                <AvatarFallback className="text-xs">
                                    {user?.name?.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col text-left leading-tight">
                                <span className="text-sm font-medium truncate">{user?.name}</span>
                                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                            </div>
                        </SidebarMenuButton>
                    </div>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}