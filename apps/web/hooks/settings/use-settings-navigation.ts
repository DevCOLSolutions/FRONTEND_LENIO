import { SettingsTabId } from "@/lib/settings-tabs"
import { useSidebarNavigation } from "@/hooks/workspace/sidebar/use-sidebar-navigation"

export function useSettingsNavigation() {
    const { navigate } = useSidebarNavigation()

    const openSection = (section: SettingsTabId) => {
        if (section === "general") {
            navigate("settings")
        } else {
            navigate(`settings/${section}`)
        }
    }

    return { openSection }
}
