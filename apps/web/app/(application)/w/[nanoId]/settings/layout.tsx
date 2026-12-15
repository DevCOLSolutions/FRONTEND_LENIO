import { WorkspaceSettingsShell } from "@/components/application/settings/workspace/workspace-settings-shell"

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    return <WorkspaceSettingsShell>{children}</WorkspaceSettingsShell>
}
