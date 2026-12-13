import React from "react"
import { SettingsSidebar } from "@/components/application/settings/settings-sidebar"

export default function SettingsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-1 min-h-0 overflow-hidden">
            <SettingsSidebar />
            <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                {children}
            </div>
        </div>
    )
}
