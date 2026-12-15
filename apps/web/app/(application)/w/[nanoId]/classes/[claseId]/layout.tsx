"use client"

import { useClase } from "@/hooks/classes/use-claseDetails"
import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useEffect } from "react"
import { ClassDetailBanner } from "@/components/application/classes/details/class-detail-banner"
import { ClassDetailSkeleton } from "@/components/application/classes/details/class-detail-skeleton"
import { ErrorState } from "@workspace/ui/components/error-state"
import { NotFoundState } from "@/components/application/layouts/not-found-state"
import { isNotFoundError } from "@/lib/api/errors"

export default function ClassDetailLayout({ children }: { children: React.ReactNode }) {
    const { nanoId, claseId } = useParams<{ nanoId: string; claseId: string }>()
    const { data: clase, isLoading, isError, error, refetch } = useClase(claseId)
    const setActive = useClaseStore((s) => s.setActive)

    useEffect(() => {
        if (clase) setActive(clase)
        return () => setActive(null)
    }, [clase, setActive])

    if (isLoading) return <ClassDetailSkeleton />
    if (isError && isNotFoundError(error)) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <NotFoundState kind="class" workspaceId={nanoId} className="w-full max-w-2xl" />
            </div>
        )
    }
    if (isError) {
        return (
            <div className="flex-1 flex items-center justify-center p-6">
                <ErrorState
                    title="No pudimos cargar esta clase"
                    description={error?.message || "Intenta nuevamente para ver el contenido de la clase."}
                    onRetry={() => refetch()}
                />
            </div>
        )
    }
    if (!clase) return <ClassDetailSkeleton />

    return (
        <div className="flex h-full min-h-0 flex-col overflow-hidden">
            <ClassDetailBanner clase={clase} />
            {clase.estado === "archivada" && (
                <div className="border-b border-border bg-muted px-6 py-2 text-sm text-muted-foreground">
                    Esta clase está archivada y es de solo lectura. Puedes restaurarla desde Configuración.
                </div>
            )}
            <main data-loader-host className="relative min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
                {children}
            </main>
        </div>
    )
}
