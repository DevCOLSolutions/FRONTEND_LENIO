"use client"

import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useClase } from "@/hooks/classes/use-claseDetails"
import { ClassEvaluationsContainer } from "@/components/application/classes/details/evaluations/class-evaluations-container"
import { LenioLoader } from "@/components/application/icons/lenio-loader"

export default function ClassEvaluationsPage() {
    const { claseId } = useParams<{ nanoId: string; claseId: string }>()
    const storeClase = useClaseStore((s) => s.active)
    const { data: queryClase, isLoading } = useClase(claseId)

    const clase = storeClase || queryClase

    if (isLoading && !clase) {
        return <LenioLoader label="Cargando las evaluaciones…" />
    }

    if (!clase) return null

    return <ClassEvaluationsContainer clase={clase} />
}

