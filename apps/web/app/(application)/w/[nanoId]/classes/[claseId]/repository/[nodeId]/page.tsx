"use client"

import ClassDetailRepository from "@/components/application/classes/details/files/class-detail-repository"
import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useClase } from "@/hooks/classes/use-claseDetails"

export default function ClassRepositoryNodePage() {
    const { claseId, nodeId } = useParams<{ nanoId: string; claseId: string; nodeId: string }>()
    const storeClase = useClaseStore((s) => s.active)
    const { data: queryClase } = useClase(claseId)

    const clase = storeClase || queryClase
    if (!clase) return null

    return <ClassDetailRepository clase={clase} initialFolderId={nodeId} />
}
