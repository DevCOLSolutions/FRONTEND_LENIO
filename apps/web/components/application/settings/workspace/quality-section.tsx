"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityStatusValue } from "@/types/quality"
import { SettingsRow } from "./settings-block"

const STATUS_TEXT: Record<QualityStatusValue, { title: string; description: string; action: string }> = {
    NotActivated: {
        title: "Lenio Quality está apagado",
        description: "Te guiamos para armar los procesos de tu institución. No creamos nada hasta que confirmes.",
        action: "Configurar",
    },
    Active: { title: "Lenio Quality está activo", description: "Lo encuentras en el menú, debajo de Lenio Lab.", action: "Abrir" },
    Paused: { title: "Lenio Quality está en pausa", description: "Puedes consultar lo guardado, pero no cambiarlo.", action: "Abrir" },
}

/** La puerta de entrada a Quality desde la configuración. Todo lo demás se maneja dentro de la app. */
export function QualitySection() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const isInstitutional = useIsInstitutionalWorkspace()
    const status = useQualityStatus()

    if (status.isError) return <ErrorState description={getApiErrorMessage(status.error)} onRetry={() => status.refetch()} />
    if (isInstitutional && !status.data) return <Skeleton className="h-20 w-full rounded-lg" />
    if (!status.data?.isAvailable || !status.data.canActivate) {
        return (
            <p className="rounded-lg border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
                Solo el propietario o un administrador de un espacio institucional puede configurar Lenio Quality.
            </p>
        )
    }

    const { title, description, action } = STATUS_TEXT[status.data.status]
    return (
        <SettingsRow title={title} description={description}>
            <Button asChild>
                <Link href={`/w/${nanoId}/quality`}>{action}</Link>
            </Button>
        </SettingsRow>
    )
}
