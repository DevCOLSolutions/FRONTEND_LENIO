"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Label } from "@workspace/ui/components/label"
import { useUpdateUserPreferences, useUserPreferences } from "@/hooks/auth/use-account-security"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useWorkspaceStore } from "@/store/workspace-store"
import { SettingsCard } from "./settings-block"
import { SaveStatus, savedNow, type SaveState } from "./save-status"

const LAST_USED = "last-used"

/** Elige qué espacio se abre al iniciar sesión. Se guarda en tu cuenta, no en el navegador. */
export function StartupWorkspaceBlock() {
    const workspaces = useWorkspaceStore((s) => s.all)
    const { data: preferences, isLoading } = useUserPreferences()
    const update = useUpdateUserPreferences()
    const [status, setStatus] = useState<SaveState>({ state: "idle" })

    const change = async (value: string) => {
        setStatus({ state: "saving" })
        try {
            await update.mutateAsync({ startupWorkspaceId: value === LAST_USED ? null : value })
            setStatus(savedNow())
        } catch (err) {
            setStatus({ state: "idle" })
            sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
        }
    }

    return (
        <SettingsCard title="Espacio de inicio" status={<SaveStatus status={status} />}>
            <div className="space-y-1.5">
                <Label>Al iniciar sesión, abrir</Label>
                <Select value={preferences?.startupWorkspaceId ?? LAST_USED} onValueChange={change} disabled={isLoading || update.isPending}>
                    <SelectTrigger className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={LAST_USED}>El último espacio que usé</SelectItem>
                        {workspaces.map((ws) => {
                            const id = ws.publicId || ws.nanoId
                            return (
                                <SelectItem key={id} value={id}>
                                    {ws.name}
                                </SelectItem>
                            )
                        })}
                    </SelectContent>
                </Select>
            </div>
        </SettingsCard>
    )
}
