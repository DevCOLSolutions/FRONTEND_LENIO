import { useState } from "react"
import { Sidebar, SidebarContent } from "@workspace/ui/components/sidebar"

import HeaderSidebar from "./header-sidebar"
import FooterSidebar from "./footer-sidebar"
import PrincipalActions from "./principal-actions"
import ItemsNav from "./items-nav"
import ItemsNavIA from "./items-nav-ia"

// 1. Escalabilidad de Modos: Fácil de extender en el futuro
type SidebarMode = "nav" | "ai"

const MODE_COMPONENTS: Record<SidebarMode, React.ComponentType> = {
    nav: ItemsNav,
    ai: ItemsNavIA,
}

export function AppSidebar() {
    const [mode, setMode] = useState<SidebarMode>("nav")

    // Si necesitas el user del store en este nivel, lo dejas; 
    // si no lo usas aquí, muévelo al componente que realmente lo renderice (ej: FooterSidebar)
    // const user = useAuthStore((s) => s.user) 

    const ActiveContent = MODE_COMPONENTS[mode]

    return (
        <Sidebar collapsible="icon" variant="inset">
            <HeaderSidebar />

            <SidebarContent>
                <PrincipalActions mode={mode} setMode={setMode} />
                {/* Renderizado dinámico y limpio */}
                <ActiveContent />
            </SidebarContent>

            <FooterSidebar />
        </Sidebar>
    )
}