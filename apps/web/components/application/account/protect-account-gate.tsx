"use client"

import { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@workspace/ui/components/button"
import { useAccountSecurity } from "@/hooks/auth/use-account-security"
import { TotpSection } from "./security-panel"

/**
 * A un espacio institucional solo se entra con la app autenticadora. El aviso se mantiene hasta que la
 * persona confirma que guardó sus códigos, aunque la app ya haya quedado activa.
 */
export function useProtectionGate(applies: boolean) {
    const queryClient = useQueryClient()
    const { data: security, isLoading } = useAccountSecurity()
    const [state, setState] = useState<"unknown" | "needed" | "done">("unknown")

    if (applies && state === "unknown" && security && !security.twoFactor.methods.includes("totp")) {
        setState("needed")
    }

    return {
        security,
        checking: applies && isLoading,
        required: applies && state === "needed",
        finish: () => {
            setState("done")
            void queryClient.invalidateQueries()
        },
    }
}

interface ProtectAccountGateProps {
    gate: ReturnType<typeof useProtectionGate>
    onLeave?: () => void
    leaveLabel?: string
}

export function ProtectAccountGate({ gate, onLeave, leaveLabel = "Volver" }: ProtectAccountGateProps) {
    if (!gate.security) return null

    return (
        <div className="mx-auto w-full max-w-md space-y-4 p-6">
            <div className="space-y-1">
                <h2 className="text-xl font-semibold">Protejamos tu cuenta</h2>
                <p className="text-sm text-muted-foreground">
                    Los espacios institucionales guardan información de estudiantes. Para usarlos, activa la app autenticadora.
                </p>
            </div>
            <TotpSection security={gate.security} onProtected={gate.finish} />
            {onLeave && (
                <Button type="button" variant="ghost" onClick={onLeave}>
                    {leaveLabel}
                </Button>
            )}
        </div>
    )
}
