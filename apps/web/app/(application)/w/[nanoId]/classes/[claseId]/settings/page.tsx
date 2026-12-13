"use client"

import ClassSettingsContainer from "@/components/application/classes/details/settings/class-settings-container"
import { useClaseStore } from "@/store/class-store"
import { useParams } from "next/navigation"
import { useClase } from "@/hooks/classes/use-claseDetails"

export default function ClassSettingsPage() {
    const { claseId } = useParams<{ nanoId: string; claseId: string }>()
    const storeClase = useClaseStore((s) => s.active)
    const { data: queryClase } = useClase(claseId)

    const clase = storeClase || queryClase
    if (!clase) return null

    return <ClassSettingsContainer clase={clase} />
}
