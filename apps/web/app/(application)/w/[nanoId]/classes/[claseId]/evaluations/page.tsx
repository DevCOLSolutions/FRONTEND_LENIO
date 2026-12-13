"use client"

import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useClase } from "@/hooks/classes/use-claseDetails"
import { ClassEvaluationsContainer } from "@/components/application/classes/details/evaluations/class-evaluations-container"
import { Skeleton } from "@workspace/ui/components/skeleton"

export default function ClassEvaluationsPage() {
    const { claseId } = useParams<{ nanoId: string; claseId: string }>()
    const storeClase = useClaseStore((s) => s.active)
    const { data: queryClase, isLoading } = useClase(claseId)

    const clase = storeClase || queryClase

    if (isLoading && !clase) {
        return (
            <div className="space-y-4 p-4">
                <Skeleton className="h-10 w-60 rounded-xl" />
                <Skeleton className="h-72 w-full rounded-2xl" />
            </div>
        )
    }

    if (!clase) return null

    return <ClassEvaluationsContainer clase={clase} />
}

